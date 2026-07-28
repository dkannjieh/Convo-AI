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
