import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect, useRef } from "react";
import { z } from "zod";
import {
  products,
  matchmakerQuiz,
  pickRecommendation,
  type Lead,
  type Message,
  type MessageCard,
} from "@/lib/mock-data";
import { useLeads, useMessages, dbLeadToLead, useWorkspace, useUpdateLead, useSendMessage, ensureConversationId } from "@/lib/data/workspace";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { generateAiReply } from "@/lib/ai/reply.functions";
import { StatusBadge, ChannelIcon } from "@/components/app/StatusBadge";
import {
  Bot, User, Send, Sparkles, Link2, CheckCircle2, Wallet, Target, Clock3,
  ThumbsUp, ShieldAlert, ChevronRight, Wand2, Gift, Mail, RefreshCcw, ShoppingBag,
  Headphones, Eye, Loader2, ArrowLeft, PanelRight, X, FlaskConical, AlertTriangle,
} from "lucide-react";

/** Kept in sync with FALLBACK_REPLY in src/lib/ai/reply.server.ts */
const AI_FALLBACK_REPLY =
  "I'm having trouble finding that right now — connecting you with the team. Someone will follow up here shortly.";


export const Route = createFileRoute("/_layout/inbox")({
  validateSearch: z.object({ id: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "AI Inbox — ConvAI" },
      { name: "description", content: "Unified AI inbox across WhatsApp, Instagram, website, and email. Matchmaker quiz, soft email capture, auto-updating CRM, lead scoring, human takeover." },
    ],
  }),
  component: InboxPage,
});

function InboxPage() {
  const { id } = Route.useSearch();
  const { data: dbLeads, isLoading: leadsLoading } = useLeads();
  const { data: workspace } = useWorkspace();
  const updateLead = useUpdateLead();
  const sendMessage = useSendMessage();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activeId, setActiveId] = useState<string | undefined>(id);
  const [filter, setFilter] = useState<"all" | "hot" | "unread">("all");
  const [aiOn, setAiOn] = useState(true);
  const [aiTyping, setAiTyping] = useState(false);
  const [needsAttention, setNeedsAttention] = useState(false);
  const [draft, setDraft] = useState("");
  const [testDraft, setTestDraft] = useState("");
  const [messagesLoaded, setMessagesLoaded] = useState<Set<string>>(new Set());
  const [mobileChat, setMobileChat] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const generateReply = useServerFn(generateAiReply);
  const aiRunnerRef = useRef<(leadId: string) => void>(() => {});
  const locallyHandledRef = useRef<Set<string>>(new Set());


  // Incoming customer messages → auto AI reply when AI is active (not on Human Takeover)
  useEffect(() => {
    if (!activeId) return;
    const channel = supabase
      .channel(`inbox-messages-${activeId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `lead_id=eq.${activeId}` },
        (payload) => {
          const row = payload.new as { id: string; from_role: string; body: string | null };
          if (row.from_role !== "lead") return;
          if (locallyHandledRef.current.has(row.id)) return;
          setLeads((prev) =>

            prev.map((l) =>
              l.id === activeId
                ? l.messages.some((m) => m.id === row.id)
                  ? l
                  : {
                      ...l,
                      messages: [...l.messages, { id: row.id, from: "lead", text: row.body ?? "", at: "now" } as Message],
                      lastMessage: row.body ?? "",
                      lastAt: "now",
                    }
                : l,
            ),
          );
          aiRunnerRef.current(activeId);
        },
      )
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [activeId]);


  // Seed local state from DB once
  useEffect(() => {
    if (!dbLeads) return;
    setLeads((prev) => {
      if (prev.length > 0) return prev;
      return dbLeads.map((d) => dbLeadToLead(d, []));
    });
    setActiveId((prev) => prev ?? dbLeads[0]?.id);
  }, [dbLeads]);

  const { data: dbMessages } = useMessages(activeId);

  // Merge fetched messages into the active lead once
  useEffect(() => {
    if (!activeId || !dbMessages) return;
    if (messagesLoaded.has(activeId)) return;
    setLeads((prev) => prev.map((l) => {
      if (l.id !== activeId) return l;
      const mapped = dbLeadToLead(
        { id: l.id } as never,
        dbMessages,
      ).messages;
      return { ...l, messages: mapped };
    }));
    setMessagesLoaded((prev) => new Set(prev).add(activeId));
  }, [activeId, dbMessages, messagesLoaded]);

  const active = leads.find((l) => l.id === activeId) ?? leads[0];

  const filtered = useMemo(() => {
    if (filter === "hot") return leads.filter((l) => l.score >= 80);
    if (filter === "unread") return leads.filter((l) => l.unread > 0);
    return leads;
  }, [leads, filter]);

  useEffect(() => { if (id) { setActiveId(id); setMobileChat(true); } }, [id]);

  // The attention flag is per-conversation — reset then load from the DB
  useEffect(() => {
    setNeedsAttention(false);
    if (!activeId) return;
    let cancelled = false;
    void supabase
      .from("conversations")
      .select("needs_attention")
      .eq("lead_id", activeId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled && (data as { needs_attention?: boolean } | null)?.needs_attention) setNeedsAttention(true);
      });
    return () => { cancelled = true; };
  }, [activeId]);

  if (leadsLoading || !active) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading inbox…
      </div>
    );
  }


  const updateActive = (fn: (l: Lead) => Lead) =>
    setLeads((prev) => prev.map((l) => (l.id === activeId ? fn(l) : l)));

  const appendMessage = (m: Message) =>
    updateActive((l) => ({
      ...l,
      messages: [...l.messages, m],
      lastMessage: m.text ?? (m.card?.kind === "matchmaker" ? "Matchmaker quiz" : m.card?.kind === "softCapture" ? "Offer sent" : "Recommendation"),
      lastAt: "now",
    }));

  const sendText = (text: string, from: "human" | "ai" = "human") => {
    appendMessage({ id: crypto.randomUUID(), from, text, at: "now" });
    if (workspace && activeId) {
      sendMessage.mutate({ workspace_id: workspace.id, lead_id: activeId, from_role: from, body: text });
      updateLead.mutate({ id: activeId, last_message: text, last_at: "now", last_activity_at: new Date().toISOString() });
    }
  };

  const handleSend = () => {
    if (!draft.trim()) return;
    sendText(draft.trim(), "human");
    setDraft("");
  };

  // TEMPORARY test tool — simulates a message arriving from the customer's channel
  const simulateIncoming = async () => {
    const text = testDraft.trim();
    if (!text || !workspace || !activeId) return;
    setTestDraft("");
    try {
      const conversationId = await ensureConversationId(workspace.id, activeId);
      const { data: row, error } = await supabase
        .from("messages")
        .insert({ workspace_id: workspace.id, lead_id: activeId, conversation_id: conversationId, from_role: "lead", body: text } as never)
        .select("id")
        .single();
      if (error) throw error;
      const insertedId = (row as { id: string } | null)?.id ?? crypto.randomUUID();
      locallyHandledRef.current.add(insertedId);

      setLeads((prev) =>
        prev.map((l) =>
          l.id === activeId
            ? l.messages.some((m) => m.id === insertedId)
              ? l
              : {
                  ...l,
                  messages: [...l.messages, { id: insertedId, from: "lead", text, at: "now" } as Message],
                  lastMessage: text,
                  lastAt: "now",
                }
            : l,
        ),
      );
      updateLead.mutate({ id: activeId, last_message: text, last_at: "now", last_activity_at: new Date().toISOString() });
      if (aiOn) void runAiReply(activeId);
    } catch (err) {
      console.error("simulate incoming failed", err);
      toast.error(err instanceof Error ? err.message : "Couldn't simulate the customer message.");
    }
  };


  // Grounded AI reply — generated server-side from catalog + persona, stored in the conversation.
  // The customer always gets a visible reply: on failure we post the fallback message
  // and flag the conversation so the owner can step in.
  const runAiReply = async (leadId: string) => {
    setAiTyping(true);
    const started = Date.now();
    const appendAi = (id: string, text: string) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                messages: [...l.messages, { id, from: "ai", text, at: "now" } as Message],
                lastMessage: text,
                lastAt: "now",
              }
            : l,
        ),
      );
    };
    const holdTyping = async () => {
      const wait = Math.max(0, 1400 - (Date.now() - started));
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    };

    try {
      const res = await generateReply({ data: { lead_id: leadId } });
      await holdTyping();
      appendAi(res.id, res.reply);
      if (res.fallback) {
        setNeedsAttention(true);
        toast.warning("AI couldn't answer — fallback sent, this chat needs your attention.");
      }
    } catch (err) {
      console.error("generate-ai-reply failed", err);
      await holdTyping();
      // Server function itself was unreachable — post the fallback from the client
      // so the conversation never goes silent, and flag it for the owner.
      let localId: string = crypto.randomUUID();
      try {
        if (workspace?.id) {
          const conversationId = await ensureConversationId(workspace.id, leadId);
          const { data: row } = await supabase
            .from("messages")
            .insert({
              workspace_id: workspace.id,
              lead_id: leadId,
              conversation_id: conversationId,
              from_role: "ai",
              body: AI_FALLBACK_REPLY,
            } as never)
            .select("id")
            .single();
          localId = (row as { id: string } | null)?.id ?? localId;
          await supabase
            .from("conversations")
            .update({
              needs_attention: true,
              attention_reason: err instanceof Error ? err.message : "AI reply failed",
            } as never)
            .eq("id", conversationId);
        }
      } catch (persistErr) {
        console.error("fallback persist failed", persistErr);
      }
      appendAi(localId, AI_FALLBACK_REPLY);
      setNeedsAttention(true);
      toast.warning("AI couldn't answer — fallback sent, this chat needs your attention.");
    } finally {
      setAiTyping(false);
    }
  };

  aiRunnerRef.current = (leadId: string) => {
    if (!aiOn) return;
    void runAiReply(leadId);
  };

  const triggerAi = () => {
    if (!activeId) return;
    void runAiReply(activeId);
  };

  // ----- Matchmaker -----
  const launchMatchmaker = () => {
    setAiTyping(true);
    setTimeout(() => {
      setAiTyping(false);
      appendMessage({
        id: crypto.randomUUID(),
        from: "ai",
        at: "now",
        text: "Let's narrow it down — quick 3-question matchmaker:",
        card: { kind: "matchmaker", step: 0, answers: [] },
      });
    }, 1200);
  };

  const answerMatchmaker = (messageId: string, value: string) => {
    updateActive((l) => ({
      ...l,
      messages: l.messages.map((m) => {
        if (m.id !== messageId || m.card?.kind !== "matchmaker") return m;
        const answers = [...m.card.answers, value];
        const nextStep = m.card.step + 1;
        const done = nextStep >= matchmakerQuiz.length;
        return { ...m, card: { kind: "matchmaker", step: nextStep, answers, done } };
      }),
    }));
    // After last question, AI follows up with a recommendation card
    const msg = active.messages.find((m) => m.id === messageId);
    if (msg?.card?.kind === "matchmaker" && msg.card.step === matchmakerQuiz.length - 1) {
      const finalAnswers = [...msg.card.answers, value];
      setAiTyping(true);
      setTimeout(() => {
        setAiTyping(false);
        const productId = pickRecommendation(finalAnswers);
        appendMessage({
          id: crypto.randomUUID(),
          from: "ai",
          at: "now",
          text: "Based on your answers, here's your best match:",
          card: { kind: "recommendation", productId },
        });
      }, 1400);
    }
  };

  // ----- Soft capture -----
  const launchSoftCapture = () => {
    setAiTyping(true);
    setTimeout(() => {
      setAiTyping(false);
      appendMessage({
        id: crypto.randomUUID(),
        from: "ai",
        at: "now",
        text: "Quick perk — drop your email and I'll send a chat-only 15% code + free delivery for this order.",
        card: { kind: "softCapture", offer: "15% off + free delivery" },
      });
    }, 1100);
  };

  const submitSoftCapture = (messageId: string, email: string) => {
    updateActive((l) => ({
      ...l,
      email: l.email ?? email,
      emailSource: l.email ? l.emailSource : "soft-capture",
      messages: l.messages.map((m) =>
        m.id === messageId && m.card?.kind === "softCapture"
          ? { ...m, card: { ...m.card, submitted: true, email } }
          : m
      ),
    }));
    if (activeId && !active.email) {
      updateLead.mutate({ id: activeId, email, email_source: "soft-capture" });
    }
    setTimeout(() => {
      sendText(`Sent! Your 15% code is on its way to ${email}. Anything else I can help with?`, "ai");
    }, 600);
  };

  // ----- Simulated checkout sync -----
  const simulateCheckoutSync = () => {
    const email = active.email ?? `${active.name.split(" ")[0].toLowerCase()}@example.com`;
    updateActive((l) => ({
      ...l,
      email,
      emailSource: l.emailSource ?? "checkout",
      syncedToCustomerList: true,
      status: "customer",
    }));
    if (activeId) {
      updateLead.mutate({
        id: activeId,
        email,
        email_source: active.emailSource ?? "checkout",
        synced_to_customer_list: true,
        status: "customer",
      });
    }
    sendText(`Order placed! ${email} added to Customer list — they'll receive post-purchase nurture and reorder campaigns.`, "ai");
  };

  return (
    <div className="flex h-full">
      {/* Lead list */}
      <aside className={`${mobileChat ? "hidden" : "flex"} md:flex w-full md:w-72 xl:w-80 shrink-0 border-r border-border bg-card/40 flex-col`}>

        <div className="p-4 border-b border-border">
          <div className="text-xs font-medium text-muted-foreground mb-2">Inbox · {filtered.length}</div>
          <div className="flex gap-1 p-1 bg-secondary rounded-xl text-xs">
            {(["all", "hot", "unread"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 py-1.5 rounded-lg capitalize transition ${filter === f ? "bg-card shadow-sm font-medium" : "text-muted-foreground hover:text-foreground"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-auto p-2">
          {filtered.map((l) => (
            <button
              key={l.id}
              onClick={() => { setActiveId(l.id); setMobileChat(true); }}

              className={`w-full text-left p-3 rounded-xl transition flex gap-3 ${
                l.id === activeId ? "bg-foreground/[0.04] ring-1 ring-ring/20" : "hover:bg-accent"
              }`}
            >
              <div className="relative shrink-0">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-foreground to-foreground/70 text-background grid place-items-center text-xs font-semibold">
                  {l.avatar}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-card grid place-items-center border border-border">
                  <ChannelIcon channel={l.channel} className="h-2.5 w-2.5" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium truncate">{l.name}</span>
                  <span className="text-[10px] text-muted-foreground shrink-0">{l.lastAt}</span>
                </div>
                <div className="text-xs text-muted-foreground truncate mt-0.5">{l.lastMessage}</div>
                <div className="flex items-center gap-2 mt-1.5">
                  <StatusBadge status={l.status} />
                  <span className="text-[10px] text-muted-foreground ml-auto tabular-nums">{l.score}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat */}
      <section className={`${mobileChat ? "flex" : "hidden"} md:flex flex-1 flex-col min-w-0 bg-background`}>
        <header className="min-h-16 border-b border-border px-3 md:px-5 py-2 md:py-0 flex items-center gap-2 md:gap-3 bg-card/40 backdrop-blur-xl">
          <button
            onClick={() => setMobileChat(false)}
            aria-label="Back to conversations"
            className="md:hidden h-9 w-9 shrink-0 grid place-items-center rounded-xl hover:bg-accent transition"
          >
            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
          </button>
          <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-foreground to-foreground/70 text-background grid place-items-center text-xs font-semibold">
            {active.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-medium truncate">{active.name}</span>
              <span className="hidden sm:inline-flex"><StatusBadge status={active.status} /></span>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 truncate">
              <ChannelIcon channel={active.channel} /> <span className="truncate">{active.product}</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <button
              onClick={() => setDetailsOpen(true)}
              className="xl:hidden inline-flex items-center gap-1.5 rounded-xl bg-secondary text-foreground px-2.5 py-2 text-xs font-medium ring-1 ring-border hover:bg-accent transition"
            >
              <PanelRight className="h-3.5 w-3.5" /> Details
            </button>
            <button
              onClick={() => {
                const next = !aiOn;
                setAiOn(next);
                // Keep the website widget in sync: takeover means the AI stops replying there too.
                if (workspace?.id && activeId) {
                  void ensureConversationId(workspace.id, activeId)
                    .then((cid) =>
                      supabase
                        .from("conversations")
                        .update({ human_takeover: !next } as never)
                        .eq("id", cid),
                    )
                    .catch((err) => console.error("takeover sync failed", err));
                }
              }}
              aria-pressed={!aiOn}
              className={`relative inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ring-1 ${
                aiOn ? "bg-ai/10 text-ai ring-ai/20 hover:bg-ai/15" : "bg-hot/10 text-hot ring-hot/25 hover:bg-hot/15"
              }`}
              title={aiOn ? "AI is replying. Click to take over as a human." : "You are replying. Click to hand back to AI."}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${aiOn ? "bg-ai animate-pulse" : "bg-hot"}`} />
              {aiOn ? <Bot className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{aiOn ? "Human Takeover" : "Human Mode · On"}</span>
            </button>
            <button className="hidden lg:inline-flex items-center gap-1.5 rounded-xl bg-won/10 text-won px-3 py-2 text-xs font-medium ring-1 ring-won/20 hover:bg-won/15 transition">
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark won
            </button>
          </div>
        </header>


        {/* Customer-facing preview strip — always shows the "Talk to a real person" affordance the lead sees */}
        <div className="border-b border-border bg-ai-soft/40 px-3 md:px-5 py-2 flex items-center gap-2 text-[11px] overflow-hidden">
          <span className="inline-flex shrink-0 items-center gap-1 text-muted-foreground">
            <Eye className="h-3 w-3" /> <span className="hidden sm:inline">Customer sees:</span>
          </span>
          <button
            onClick={() => setAiOn(false)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-card ring-1 ring-border px-2.5 py-1 font-medium text-foreground hover:ring-ai/40 hover:text-ai transition"
          >
            <Headphones className="h-3 w-3" /> Talk to a real person
          </button>
          <span className="hidden md:inline text-muted-foreground">— always visible in the chat widget. One tap pings you to take over.</span>
        </div>

        {needsAttention && (
          <div className="border-b border-hot/25 bg-hot/10 px-3 md:px-5 py-2 flex items-center gap-2 text-[11px] text-hot font-medium">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>AI couldn't answer this one — a fallback reply was sent. This chat needs your attention.</span>
            <button
              onClick={async () => {
                setNeedsAttention(false);
                if (workspace?.id && activeId) {
                  try {
                    const cid = await ensureConversationId(workspace.id, activeId);
                    await supabase
                      .from("conversations")
                      .update({ needs_attention: false, attention_reason: null } as never)
                      .eq("id", cid);
                  } catch (err) { console.error("clear attention failed", err); }
                }
              }}
              className="ml-auto shrink-0 rounded-lg bg-card px-2 py-1 ring-1 ring-hot/25 hover:bg-hot/5 transition"
            >
              Mark handled
            </button>
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 md:p-6 space-y-4">
          {active.messages.map((m) => (
            <ChatBubble
              key={m.id}
              m={m}
              onAnswerMatchmaker={(v) => answerMatchmaker(m.id, v)}
              onSubmitCapture={(email) => submitSoftCapture(m.id, email)}
            />
          ))}
          {aiTyping && (
            <div className="flex items-end gap-2">
              <div className="h-7 w-7 rounded-full bg-ai/10 text-ai grid place-items-center"><Bot className="h-3.5 w-3.5" /></div>
              <div className="glass rounded-2xl rounded-bl-md px-4 py-3 inline-flex items-center gap-1">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border bg-card/50 backdrop-blur-xl p-3 md:p-4">
          {aiOn && (
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-ai font-medium">
                <Sparkles className="h-3.5 w-3.5" /> AI tools
              </span>
              <button onClick={launchMatchmaker} className="inline-flex items-center gap-1 rounded-lg bg-ai/10 hover:bg-ai/15 px-2.5 py-1 font-medium ring-1 ring-ai/20 transition text-ai">
                <Wand2 className="h-3 w-3" /> Send matchmaker quiz
              </button>
              <button onClick={launchSoftCapture} className="inline-flex items-center gap-1 rounded-lg bg-warm/10 hover:bg-warm/20 px-2.5 py-1 font-medium ring-1 ring-warm/25 transition text-warm">
                <Gift className="h-3 w-3" /> Offer perk for email
              </button>
              <button onClick={triggerAi} className="ml-auto inline-flex items-center gap-1 rounded-lg bg-foreground text-background px-2.5 py-1 font-medium hover:opacity-90 transition">
                Auto-reply <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          )}
          <div className="relative">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              rows={2}
              placeholder={aiOn ? "AI is handling this chat. Type to take over…" : "Reply as yourself…"}
              className="w-full resize-none rounded-xl bg-secondary/60 border border-transparent focus:bg-card focus:border-ring outline-none px-4 py-3 text-sm transition"
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-2">
              <button className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-accent transition">
                <Link2 className="h-3.5 w-3.5" /> Payment link
              </button>
              <button onClick={handleSend} className="inline-flex items-center gap-1.5 rounded-lg bg-foreground text-background px-3 py-1.5 text-xs font-medium hover:opacity-90 transition">
                Send <Send className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Test mode — temporary simulator for incoming customer messages */}
          <div className="mt-3 rounded-xl border border-dashed border-warm/40 bg-warm/5 p-2.5">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-full bg-warm/15 text-warm ring-1 ring-warm/30 px-2 py-0.5 font-semibold uppercase tracking-wide">
                <FlaskConical className="h-3 w-3" /> Test mode
              </span>
              <span className="text-muted-foreground">
                Simulate an incoming customer message — not the real channel.
                {aiOn ? " AI will auto-reply." : " Human Takeover is on, so no AI reply."}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                value={testDraft}
                onChange={(e) => setTestDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void simulateIncoming(); } }}
                placeholder={`Type as ${active.name}…`}
                className="flex-1 min-w-0 rounded-lg bg-card border border-border focus:border-ring outline-none px-3 py-2 text-sm transition"
              />
              <button
                onClick={() => void simulateIncoming()}
                disabled={!testDraft.trim()}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-warm text-white px-3 py-2 text-xs font-medium hover:opacity-90 disabled:opacity-40 transition"
              >
                Send as customer <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* CRM pane — desktop */}
      <aside className="hidden xl:flex w-72 2xl:w-80 shrink-0 border-l border-border bg-card/40 flex-col overflow-auto">
        <CrmPanelContent active={active} onCheckoutSync={simulateCheckoutSync} />
      </aside>

      {/* CRM pane — mobile/tablet slide-up drawer */}
      {detailsOpen && (
        <div className="xl:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <button
            aria-label="Close details"
            onClick={() => setDetailsOpen(false)}
            className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
          />
          <div className="relative max-h-[85vh] w-full rounded-t-3xl bg-card border-t border-border shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center gap-2 px-5 pt-4">
              <span className="mx-auto h-1.5 w-10 rounded-full bg-border" />
              <button
                onClick={() => setDetailsOpen(false)}
                className="absolute right-4 top-3 h-8 w-8 grid place-items-center rounded-xl hover:bg-accent transition"
                aria-label="Close"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 overflow-auto flex flex-col">
              <CrmPanelContent active={active} onCheckoutSync={simulateCheckoutSync} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CrmPanelContent({
  active,
  onCheckoutSync,
}: {
  active: Lead;
  onCheckoutSync: () => void;
}) {
  return (
    <>
        <div className="p-5 border-b border-border">
          <div className="text-xs font-medium text-muted-foreground">Lead intelligence</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight">{active.score}</span>
            <span className="text-xs text-muted-foreground">/ 100 score</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-secondary overflow-hidden">
            <div className={`h-full ${active.score >= 80 ? "bg-hot" : active.score >= 60 ? "bg-warm" : active.score >= 40 ? "bg-cold" : "bg-muted-foreground/40"}`} style={{ width: `${active.score}%` }} />
          </div>
          <div className="mt-3 text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-ai" /> Auto-extracted by AI · updated live
          </div>
        </div>

        {/* Contact + audience sync */}
        <div className="p-5 border-b border-border space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Mail className="h-3.5 w-3.5" /> Contact
          </div>
          {active.email ? (
            <div className="rounded-xl bg-secondary/70 p-3">
              <div className="text-sm font-medium truncate">{active.email}</div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <SourceBadge source={active.emailSource} />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px]">
                {active.syncedToCustomerList ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-won/10 text-won ring-1 ring-won/20 px-2 py-0.5 font-medium">
                    <RefreshCcw className="h-3 w-3" /> Synced to Customer list
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ai/10 text-ai ring-1 ring-ai/20 px-2 py-0.5 font-medium">
                    <RefreshCcw className="h-3 w-3" /> Auto-syncs on checkout
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
              No email yet. AI can deploy a <span className="text-warm font-medium">soft capture</span> offer to grab one.
            </div>
          )}
        </div>

        <div className="p-5 space-y-4">
          <CrmRow icon={<Wallet className="h-3.5 w-3.5" />} label="Estimated budget" value={active.crm.budget} />
          <CrmRow icon={<Clock3 className="h-3.5 w-3.5" />} label="Buying timeline" value={active.crm.timeline} />
          <CrmRow icon={<Wallet className="h-3.5 w-3.5 text-won" />} label="Customer LTV" value={`$${active.crm.ltv.toLocaleString()}`} />

          <CrmList icon={<ThumbsUp className="h-3.5 w-3.5 text-won" />} label="Preferences" items={active.crm.drivers} tone="won" />
          <CrmList icon={<ShieldAlert className="h-3.5 w-3.5 text-hot" />} label="Objections" items={active.crm.roadblocks} tone="hot" />
        </div>

        {/* Explainable score breakdown */}
        <div className="px-5 pb-5">
          <div className="rounded-2xl border border-border bg-secondary/40 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-ai" />
              <span className="font-medium text-foreground">Why this score?</span>
              <span className="ml-auto tabular-nums text-foreground font-semibold">{active.score}<span className="text-muted-foreground font-normal">/100</span></span>
            </div>
            <ul className="mt-3 space-y-2">
              {active.crm.scoreBreakdown.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-xs">
                  <span className={`mt-0.5 inline-flex h-4 min-w-8 px-1 items-center justify-center rounded-md text-[10px] font-semibold tabular-nums ring-1 ${
                    r.delta >= 0
                      ? "bg-won/10 text-won ring-won/25"
                      : "bg-hot/10 text-hot ring-hot/25"
                  }`}>
                    {r.delta >= 0 ? `+${r.delta}` : r.delta}
                  </span>
                  <span className="text-foreground/85 leading-snug">{r.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t border-border text-[10px] text-muted-foreground">
              Auto-generated from the last {active.messages.length} messages. Re-scores in real time.
            </div>
          </div>
        </div>

        <div className="mt-auto p-5 border-t border-border space-y-2">
          <button className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-ai text-background py-2.5 text-sm font-semibold hover:opacity-90 transition shadow-[0_8px_24px_-12px_rgba(59,130,246,0.6)]">
            <Link2 className="h-4 w-4" /> Generate payment link
          </button>
          <button
            onClick={onCheckoutSync}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-won text-background py-2.5 text-sm font-semibold hover:opacity-90 transition"
          >
            <CheckCircle2 className="h-4 w-4" /> Mark as won
          </button>
          <div className="flex gap-2 pt-1">
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary text-foreground py-2 text-xs font-medium hover:bg-accent transition">
              <ShoppingBag className="h-3.5 w-3.5" /> Checkout
            </button>
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary text-foreground py-2 text-xs font-medium hover:bg-accent transition">
              <Target className="h-3.5 w-3.5" /> Campaign
            </button>
          </div>
        </div>
    </>
  );
}


function SourceBadge({ source }: { source?: Lead["emailSource"] }) {
  if (!source) return null;
  const map = {
    "soft-capture": { label: "Captured via AI offer", cls: "text-warm" },
    "checkout": { label: "Captured at checkout", cls: "text-won" },
    "manual": { label: "Added manually", cls: "text-muted-foreground" },
  } as const;
  const m = map[source];
  return <span className={`${m.cls} font-medium`}>{m.label}</span>;
}

function ChatBubble({
  m,
  onAnswerMatchmaker,
  onSubmitCapture,
}: {
  m: Message;
  onAnswerMatchmaker: (value: string) => void;
  onSubmitCapture: (email: string) => void;
}) {
  if (m.from === "lead") {
    return (
      <div className="flex items-end gap-2">
        <div className="h-7 w-7 rounded-full bg-secondary text-muted-foreground grid place-items-center text-[10px] font-semibold">L</div>
        <div className="max-w-[70%] bg-secondary rounded-2xl rounded-bl-md px-4 py-2.5 text-sm">{m.text}</div>
        <span className="text-[10px] text-muted-foreground">{m.at}</span>
      </div>
    );
  }
  const isAi = m.from === "ai";
  return (
    <div className="flex items-end justify-end gap-2">
      <span className="text-[10px] text-muted-foreground">{m.at}</span>
      <div className="max-w-[78%] flex flex-col items-end gap-2">
        {m.text && (
          <div className={`rounded-2xl rounded-br-md px-4 py-2.5 text-sm ${
            isAi ? "bg-ai/10 text-foreground ring-1 ring-ai/20" : "bg-foreground text-background"
          }`}>
            {isAi && (
              <div className="flex items-center gap-1 text-[10px] font-medium text-ai mb-1">
                <Bot className="h-3 w-3" /> ConvAI
              </div>
            )}
            {m.text}
          </div>
        )}
        {m.card?.kind === "matchmaker" && (
          <MatchmakerCard card={m.card} onAnswer={onAnswerMatchmaker} />
        )}
        {m.card?.kind === "softCapture" && (
          <SoftCaptureCard card={m.card} onSubmit={onSubmitCapture} />
        )}
        {m.card?.kind === "recommendation" && (
          <RecommendationCard productId={m.card.productId} />
        )}
      </div>
      <div className={`h-7 w-7 rounded-full grid place-items-center ${isAi ? "bg-ai/10 text-ai" : "bg-foreground text-background"}`}>
        {isAi ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
      </div>
    </div>
  );
}

function MatchmakerCard({
  card,
  onAnswer,
}: {
  card: Extract<MessageCard, { kind: "matchmaker" }>;
  onAnswer: (value: string) => void;
}) {
  const total = matchmakerQuiz.length;
  const current = matchmakerQuiz[card.step];

  if (card.done || !current) {
    return (
      <div className="glass-strong rounded-2xl p-3 w-[300px]">
        <div className="flex items-center gap-2 text-[11px] font-medium text-ai">
          <Wand2 className="h-3.5 w-3.5" /> Matchmaker complete
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {card.answers.map((a, i) => (
            <span key={i} className="text-[11px] px-2 py-0.5 rounded-lg bg-secondary text-foreground/80">{a}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-2xl p-4 w-[320px]">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 text-ai font-medium">
          <Wand2 className="h-3.5 w-3.5" /> Matchmaker
        </span>
        <span>Step {card.step + 1} of {total}</span>
      </div>
      <div className="mt-1 h-1 w-full rounded-full bg-secondary overflow-hidden">
        <div className="h-full bg-ai transition-all" style={{ width: `${((card.step) / total) * 100}%` }} />
      </div>
      <div className="mt-3 text-sm font-medium">{current.question}</div>
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {current.options.map((o) => (
          <button
            key={o.value}
            onClick={() => onAnswer(o.value)}
            className="text-left text-xs px-3 py-2 rounded-lg bg-secondary/80 hover:bg-ai/10 hover:text-ai hover:ring-1 hover:ring-ai/30 transition"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function SoftCaptureCard({
  card,
  onSubmit,
}: {
  card: Extract<MessageCard, { kind: "softCapture" }>;
  onSubmit: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (card.submitted) {
    return (
      <div className="glass-strong rounded-2xl p-3 w-[300px]">
        <div className="flex items-center gap-2 text-[11px] font-medium text-won">
          <CheckCircle2 className="h-3.5 w-3.5" /> {card.email} captured
        </div>
        <div className="mt-1 text-[11px] text-muted-foreground">
          Pushed to CRM · no signup required · perk emailed.
        </div>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-2xl p-4 w-[320px]">
      <div className="flex items-center gap-2 text-[11px] font-medium text-warm">
        <Gift className="h-3.5 w-3.5" /> Soft capture · {card.offer}
      </div>
      <div className="mt-2 flex gap-1.5">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && valid) onSubmit(email); }}
          placeholder="you@email.com"
          className="flex-1 text-sm rounded-lg bg-secondary/80 px-3 py-2 outline-none focus:ring-2 focus:ring-warm/40 transition"
        />
        <button
          disabled={!valid}
          onClick={() => onSubmit(email)}
          className="rounded-lg bg-warm text-background px-3 py-2 text-xs font-medium disabled:opacity-40 hover:opacity-90 transition"
        >
          Claim
        </button>
      </div>
      <div className="mt-2 text-[10px] text-muted-foreground">
        Email auto-synced to CRM as a lead. No account required.
      </div>
    </div>
  );
}

function RecommendationCard({ productId }: { productId: string }) {
  const p = products.find((x) => x.id === productId);
  if (!p) return null;
  return (
    <div className="glass-strong rounded-2xl p-4 w-[320px]">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-ai inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> Recommended for you
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{p.tag}</span>
      </div>
      <div className="mt-2 text-sm font-semibold">{p.name}</div>
      <div className="text-xs text-muted-foreground leading-relaxed mt-1">{p.blurb}</div>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-base font-semibold tracking-tight">${p.price.toLocaleString()}</div>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-foreground text-background px-3 py-1.5 text-xs font-medium hover:opacity-90 transition">
          <Link2 className="h-3 w-3" /> Send payment link
        </button>
      </div>
    </div>
  );
}

function CrmRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="flex items-center gap-2 text-muted-foreground text-xs">{icon} {label}</div>
      <div className="font-medium text-right">{value}</div>
    </div>
  );
}

function CrmList({ icon, label, items, tone }: { icon: React.ReactNode; label: string; items: string[]; tone: "won" | "hot" }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2">{icon} {label}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 && <span className="text-xs text-muted-foreground italic">None detected</span>}
        {items.map((i) => (
          <span key={i} className={`text-[11px] px-2 py-1 rounded-lg ring-1 ${tone === "won" ? "bg-won/10 text-won ring-won/20" : "bg-hot/10 text-hot ring-hot/20"}`}>
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}
