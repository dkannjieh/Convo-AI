import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const generateAiReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z
      .object({
        conversation_id: z.string().uuid().optional(),
        lead_id: z.string().uuid().optional(),
      })
      .refine((v) => !!v.conversation_id || !!v.lead_id, {
        message: "conversation_id or lead_id is required",
      }),
  )
  .handler(async ({ data, context }) => {
    const { buildSystemPrompt, buildMessages, callGemini } = await import("./reply.server");
    const { supabase } = context;

    // Resolve the conversation → lead + workspace (RLS scopes this to the owner)
    let leadId = data.lead_id ?? null;
    let conversationId = data.conversation_id ?? null;
    let workspaceId: string | null = null;

    if (conversationId) {
      const { data: convo, error } = await supabase
        .from("conversations")
        .select("id, lead_id, workspace_id")
        .eq("id", conversationId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!convo) throw new Error("Conversation not found.");
      leadId = convo.lead_id;
      workspaceId = convo.workspace_id;
    }

    if (!leadId) throw new Error("Conversation not found.");

    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, name, workspace_id, product, channel")
      .eq("id", leadId)
      .maybeSingle();
    if (leadErr) throw new Error(leadErr.message);
    if (!lead) throw new Error("Lead not found.");
    workspaceId = workspaceId ?? lead.workspace_id;

    // Every message belongs to a conversation — resolve or create the lead's thread
    if (!conversationId) {
      const { data: existing } = await supabase
        .from("conversations")
        .select("id")
        .eq("lead_id", leadId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (existing?.id) {
        conversationId = existing.id;
      } else {
        const { data: created, error: convErr } = await supabase
          .from("conversations")
          .insert({ workspace_id: workspaceId, lead_id: leadId, channel: lead.channel ?? "website" })
          .select("id")
          .single();
        if (convErr) throw new Error(convErr.message);
        conversationId = created.id;
      }
    }


    const [{ data: workspace }, { data: history }, { data: catalog }] = await Promise.all([
      supabase
        .from("workspaces")
        .select("id, name, industry, ai_persona, require_discount_approval, discount_threshold")
        .eq("id", workspaceId)
        .maybeSingle(),
      supabase
        .from("messages")
        .select("from_role, body")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(40),
      supabase
        .from("catalog_items")
        .select("name, price, stock, stock_status")
        .eq("workspace_id", workspaceId),
    ]);

    if (!workspace) throw new Error("Workspace not found.");

    const rows = history ?? [];
    const lastCustomer = [...rows].reverse().find((m) => m.from_role === "lead");
    const question = (lastCustomer?.body ?? "").toLowerCase();

    // Ground on the catalog items relevant to the question / the lead's product,
    // falling back to the full catalog so the model always sees real data only.
    const all = catalog ?? [];
    const matched = all.filter((c) => {
      const name = c.name.toLowerCase();
      if (lead.product && lead.product.toLowerCase() === name) return true;
      return name
        .split(/\s+/)
        .some((word) => word.length > 3 && question.includes(word));
    });
    const grounding = matched.length > 0 ? matched : all;

    const systemPrompt = buildSystemPrompt({
      businessName: workspace.name,
      industry: workspace.industry,
      persona: workspace.ai_persona,
      catalog: grounding,
      requireDiscountApproval: workspace.require_discount_approval,
      discountThreshold: workspace.discount_threshold,
    });

    // The customer must always get a visible answer. If generation fails or times
    // out we send a safe fallback and flag the conversation for the owner.
    let reply: string;
    let fallback = false;
    let failureReason: string | null = null;
    try {
      reply = await callGemini(buildMessages(systemPrompt, rows));
    } catch (err) {
      const { FALLBACK_REPLY } = await import("./reply.server");
      reply = FALLBACK_REPLY;
      fallback = true;
      failureReason = err instanceof Error ? err.message : "AI generation failed.";
      console.error("[generate-ai-reply] falling back", failureReason);
      await supabase
        .from("conversations")
        .update({ needs_attention: true, attention_reason: failureReason } as never)
        .eq("id", conversationId);
    }

    const { data: inserted, error: insertErr } = await supabase
      .from("messages")
      .insert({
        workspace_id: workspaceId,
        lead_id: leadId,
        conversation_id: conversationId,
        from_role: "ai",
        body: reply,
      })
      .select("id, created_at")
      .single();
    if (insertErr) throw new Error(insertErr.message);

    await supabase
      .from("leads")
      .update({
        last_message: reply,
        last_at: new Date().toISOString(),
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", leadId);

    return {
      id: inserted.id,
      lead_id: leadId,
      reply,
      grounded_items: grounding.length,
      fallback,
      needs_attention: fallback,
      failure_reason: failureReason,
    };
  });
