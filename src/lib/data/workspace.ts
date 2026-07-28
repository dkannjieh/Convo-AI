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
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export function dbLeadToLead(db: DbLead, msgs: DbMessage[] = []): Lead {
  return {
    id: db.id,
    name: db.name,
    avatar: db.avatar ?? db.name.slice(0, 2).toUpperCase(),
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
