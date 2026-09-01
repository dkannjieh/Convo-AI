// Server-only logic for the public, embeddable website chat widget.
// Callers are anonymous website visitors, so every request is scoped by the
// workspace's public widget_key and an opaque per-visitor token.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { FALLBACK_REPLY, buildMessages, buildSystemPrompt, callGemini } from "@/lib/ai/reply.server";

export const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
};

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...corsHeaders },
  });
}

export type WidgetMessage = {
  id: string;
  from: "lead" | "ai" | "human";
  text: string;
  at: string;
};

async function resolveWorkspace(widgetKey: string) {
  const { data, error } = await supabaseAdmin
    .from("workspaces")
    .select("id, name, industry, ai_persona, require_discount_approval, discount_threshold")
    .eq("widget_key", widgetKey)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

async function findConversation(workspaceId: string, visitorToken: string) {
  const { data, error } = await supabaseAdmin
    .from("conversations")
    .select("id, lead_id, human_takeover")
    .eq("workspace_id", workspaceId)
    .eq("visitor_token", visitorToken)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getWidgetConfig(widgetKey: string) {
  const workspace = await resolveWorkspace(widgetKey);
  if (!workspace) return null;
  return { business_name: workspace.name, persona: workspace.ai_persona };
}

export async function getWidgetHistory(widgetKey: string, visitorToken: string) {
  const workspace = await resolveWorkspace(widgetKey);
  if (!workspace) return null;
  const convo = await findConversation(workspace.id, visitorToken);
  if (!convo) return { business_name: workspace.name, messages: [] as WidgetMessage[] };

  const { data } = await supabaseAdmin
    .from("messages")
    .select("id, from_role, body, created_at")
    .eq("conversation_id", convo.id)
    .order("created_at", { ascending: true })
    .limit(100);

  return {
    business_name: workspace.name,
    messages: (data ?? [])
      .filter((m) => (m.body ?? "").trim().length > 0)
      .map((m) => ({
        id: m.id,
        from: m.from_role as WidgetMessage["from"],
        text: m.body as string,
        at: m.created_at,
      })),
  };
}

/**
 * Treats a website visitor's message as a real incoming customer message:
 * ensures a lead + conversation exist for this visitor, stores the message,
 * and (unless the owner has taken over) generates a grounded AI reply.
 */
export async function handleVisitorMessage(input: {
  widgetKey: string;
  visitorToken: string;
  message: string;
  pageUrl?: string | null;
}) {
  const workspace = await resolveWorkspace(input.widgetKey);
  if (!workspace) return { error: "Unknown widget key.", status: 404 as const };

  let convo = await findConversation(workspace.id, input.visitorToken);

  if (!convo) {
    const shortId = input.visitorToken.slice(0, 6).toUpperCase();
    const { data: lead, error: leadErr } = await supabaseAdmin
      .from("leads")
      .insert({
        workspace_id: workspace.id,
        name: `Website visitor ${shortId}`,
        avatar: "WV",
        channel: "website",
        status: "warm",
        score: 40,
        last_message: input.message,
        last_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (leadErr) return { error: leadErr.message, status: 500 as const };

    const { data: created, error: convErr } = await supabaseAdmin
      .from("conversations")
      .insert({
        workspace_id: workspace.id,
        lead_id: lead.id,
        channel: "website",
        visitor_token: input.visitorToken,
      })
      .select("id, lead_id, human_takeover")
      .single();
    if (convErr) return { error: convErr.message, status: 500 as const };
    convo = created;
  }

  const { data: visitorMsg, error: insertErr } = await supabaseAdmin
    .from("messages")
    .insert({
      workspace_id: workspace.id,
      lead_id: convo.lead_id,
      conversation_id: convo.id,
      from_role: "lead",
      body: input.message,
    })
    .select("id, created_at")
    .single();
  if (insertErr) return { error: insertErr.message, status: 500 as const };

  await supabaseAdmin
    .from("leads")
    .update({
      last_message: input.message,
      last_at: new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", convo.lead_id);

  const visitor: WidgetMessage = {
    id: visitorMsg.id,
    from: "lead",
    text: input.message,
    at: visitorMsg.created_at,
  };

  // Human Takeover: the owner replies from the ConvAI inbox instead.
  if (convo.human_takeover) {
    return { visitor, reply: null, human_takeover: true, status: 200 as const };
  }

  const [{ data: history }, { data: catalog }] = await Promise.all([
    supabaseAdmin
      .from("messages")
      .select("from_role, body")
      .eq("conversation_id", convo.id)
      .order("created_at", { ascending: true })
      .limit(40),
    supabaseAdmin
      .from("catalog_items")
      .select("name, price, stock, stock_status")
      .eq("workspace_id", workspace.id),
  ]);

  const question = input.message.toLowerCase();
  const all = catalog ?? [];
  const matched = all.filter((c) =>
    c.name
      .toLowerCase()
      .split(/\s+/)
      .some((word) => word.length > 3 && question.includes(word)),
  );
  const grounding = matched.length > 0 ? matched : all;

  const systemPrompt = buildSystemPrompt({
    businessName: workspace.name,
    industry: workspace.industry,
    persona: workspace.ai_persona,
    catalog: grounding,
    requireDiscountApproval: workspace.require_discount_approval,
    discountThreshold: workspace.discount_threshold,
  });

  // The visitor must always see a reply. If generation fails or times out we
  // send the fallback message and flag the conversation for the owner.
  let replyText: string;
  let fallback = false;
  try {
    replyText = await callGemini(buildMessages(systemPrompt, history ?? []));
  } catch (err) {
    const reason = err instanceof Error ? err.message : "AI is unavailable right now.";
    console.error("[widget] AI reply fallback", reason);
    replyText = FALLBACK_REPLY;
    fallback = true;
    await supabaseAdmin
      .from("conversations")
      .update({ needs_attention: true, attention_reason: reason } as never)
      .eq("id", convo.id);
  }

  const { data: aiMsg, error: aiErr } = await supabaseAdmin
    .from("messages")
    .insert({
      workspace_id: workspace.id,
      lead_id: convo.lead_id,
      conversation_id: convo.id,
      from_role: "ai",
      body: replyText,
    })
    .select("id, created_at")
    .single();
  if (aiErr) return { error: aiErr.message, status: 500 as const, visitor };

  await supabaseAdmin
    .from("leads")
    .update({
      last_message: replyText,
      last_at: new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", convo.lead_id);

  return {
    visitor,
    reply: { id: aiMsg.id, from: "ai" as const, text: replyText, at: aiMsg.created_at },
    human_takeover: false,
    fallback,
    status: 200 as const,
  };
}
