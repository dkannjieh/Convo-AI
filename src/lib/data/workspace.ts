import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Lead, Message, MessageCard } from "@/lib/mock-data";

export type DbLead = {
  id: string;
  workspace_id: string;
  name: string;
  avatar: string | null;
  channel: "whatsapp" | "instagram" | "website" | "email";
  status: "hot" | "warm" | "cold" | "tire-kicker" | "customer";
  score: number;
  product: string | null;
  last_message: string | null;
  last_at: string | null;
  unread: number;
  email: string | null;
  email_source: "soft-capture" | "checkout" | "manual" | null;
  synced_to_customer_list: boolean;
  budget: string | null;
  timeline: string | null;
  drivers: string[];
  roadblocks: string[];
  ltv: number;
  score_breakdown: { label: string; delta: number; tone: "won" | "warm" | "hot" | "cold" }[];
  follow_up_step: number;
  follow_up_last_sent_at: string | null;
  last_activity_at: string | null;
  created_at: string;
};

export type DbMessage = {
  id: string;
  lead_id: string;
  from_role: "lead" | "ai" | "human";
  body: string | null;
  card: unknown;
  created_at: string;
};

export function useWorkspace() {
  return useQuery({
    queryKey: ["workspace"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useLeads() {
  return useQuery({
    queryKey: ["leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as DbLead[];
    },
  });
}

export function useMessages(leadId: string | undefined) {
  return useQuery({
    queryKey: ["messages", leadId],
    enabled: !!leadId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("lead_id", leadId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as DbMessage[];
    },
  });
}

function relTime(iso: string | null): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const diff = Date.now() - t;
  const m = Math.max(0, Math.floor(diff / 60000));
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export function dbLeadToLead(db: DbLead, msgs: DbMessage[] = []): Lead {
  const name = db?.name ?? "Unknown";
  return {
    id: db.id,
    name,
    avatar: db.avatar ?? name.slice(0, 2).toUpperCase(),
    channel: db.channel,
    status: db.status,
    score: db.score,
    product: db.product ?? "",
    lastMessage: db.last_message ?? "",
    lastAt: relTime(db.last_at),
    unread: db.unread,
    email: db.email ?? undefined,
    emailSource: db.email_source ?? undefined,
    syncedToCustomerList: db.synced_to_customer_list,
    crm: {
      budget: db.budget ?? "—",
      timeline: db.timeline ?? "—",
      drivers: db.drivers ?? [],
      roadblocks: db.roadblocks ?? [],
      ltv: Number(db.ltv ?? 0),
      scoreBreakdown: db.score_breakdown ?? [],
    },
    messages: msgs.map((m) => ({
      id: m.id,
      from: m.from_role,
      text: m.body ?? undefined,
      at: relTime(m.created_at),
      card: (m.card as MessageCard | null) ?? undefined,
    })) as Message[],
  };
}

// ---------------- Mutations & additional reads ----------------

import { useMutation, useQueryClient } from "@tanstack/react-query";

export type DbCatalogItem = {
  id: string;
  workspace_id: string;
  name: string;
  price: number;
  stock: number;
  stock_status: "in_stock" | "low_stock" | "out_of_stock";
  created_at: string;
};

export type DbCampaign = {
  id: string;
  workspace_id: string;
  name: string;
  channel: "email" | "sms" | "whatsapp";
  segment: string;
  status: string;
  subject: string | null;
  body: string | null;
  sent: number;
  open_rate: number;
  click_rate: number;
  revenue: number;
  sent_at: string | null;
  created_at: string;
};

export type SequenceStep = { id: number; label: string; delay: string; template: string };

export type DbSequence = {
  id: string;
  workspace_id: string;
  name: string;
  cadence: SequenceStep[];
  created_at: string;
};

export function useCatalog() {
  return useQuery({
    queryKey: ["catalog_items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("catalog_items")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as DbCatalogItem[];
    },
  });
}

export function useCampaigns() {
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as DbCampaign[];
    },
  });
}

export function useSequences() {
  return useQuery({
    queryKey: ["follow_up_sequences"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("follow_up_sequences")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as DbSequence[];
    },
  });
}

export function useUpdateWorkspace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: { id: string } & Record<string, unknown>) => {
      const { id, ...rest } = patch;
      const { error } = await supabase.from("workspaces").update(rest as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workspace"] }),
  });
}

export function useUpdateSequence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, cadence }: { id: string; cadence: SequenceStep[] }) => {
      const { error } = await supabase
        .from("follow_up_sequences")
        .update({ cadence: cadence as unknown as never })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["follow_up_sequences"] }),
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Record<string, unknown>) => {
      const { error } = await supabase.from("leads").update(patch as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
  });
}

export function useCreateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      workspace_id: string;
      name: string;
      channel: string;
      segment: string;
      status: string;
      subject: string | null;
      body: string;
    }) => {
      const { error } = await supabase.from("campaigns").insert(input as never);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}

export function useCreateCatalogItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { workspace_id: string; name: string; price: number; stock: number; stock_status: string }) => {
      const { error } = await supabase.from("catalog_items").insert(input as never);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["catalog_items"] }),
  });
}

/**
 * Every message belongs to a conversation. Returns the lead's existing
 * conversation id, creating one (matching the lead's channel) if needed.
 */
export async function ensureConversationId(workspaceId: string, leadId: string): Promise<string> {
  const { data: existing, error } = await supabase
    .from("conversations")
    .select("id")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (existing?.id) return existing.id;

  const { data: lead } = await supabase
    .from("leads")
    .select("channel")
    .eq("id", leadId)
    .maybeSingle();

  const { data: created, error: createErr } = await supabase
    .from("conversations")
    .insert({ workspace_id: workspaceId, lead_id: leadId, channel: lead?.channel ?? "website" } as never)
    .select("id")
    .single();
  if (createErr) throw createErr;
  return (created as { id: string }).id;
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      workspace_id: string;
      lead_id: string;
      from_role: "lead" | "ai" | "human";
      body: string;
    }) => {
      const conversation_id = await ensureConversationId(input.workspace_id, input.lead_id);
      const { error } = await supabase.from("messages").insert({ ...input, conversation_id } as never);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["messages", vars.lead_id] });
      qc.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

