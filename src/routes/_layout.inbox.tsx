import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect, useRef } from "react";
import { z } from "zod";
import { leads as seedLeads, type Lead, type Message } from "@/lib/mock-data";
import { StatusBadge, ChannelIcon } from "@/components/app/StatusBadge";
import { Bot, User, Send, Sparkles, Link2, CheckCircle2, Wallet, Target, Clock3, ThumbsUp, ShieldAlert, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_layout/inbox")({
  validateSearch: z.object({ id: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "AI Inbox — ConvAI" },
      { name: "description", content: "Unified AI inbox across WhatsApp, Instagram, website, and email. Auto-updating CRM, lead scoring, human takeover." },
    ],
  }),
  component: InboxPage,
});

function InboxPage() {
  const { id } = Route.useSearch();
  const [leads, setLeads] = useState<Lead[]>(seedLeads);
  const [activeId, setActiveId] = useState<string>(id ?? leads[0].id);
  const [filter, setFilter] = useState<"all" | "hot" | "unread">("all");
  const [aiOn, setAiOn] = useState(true);
  const [aiTyping, setAiTyping] = useState(false);
  const [draft, setDraft] = useState("");

  const active = leads.find((l) => l.id === activeId) ?? leads[0];

  const filtered = useMemo(() => {
    if (filter === "hot") return leads.filter((l) => l.score >= 80);
    if (filter === "unread") return leads.filter((l) => l.unread > 0);
    return leads;
  }, [leads, filter]);

  useEffect(() => { if (id) setActiveId(id); }, [id]);

  const send = (text: string, from: "human" | "ai" = "human") => {
    const msg: Message = { id: crypto.randomUUID(), from, text, at: "now" };
    setLeads((prev) => prev.map((l) => l.id === activeId ? { ...l, messages: [...l.messages, msg], lastMessage: text, lastAt: "now" } : l));
  };

  const handleSend = () => {
    if (!draft.trim()) return;
    send(draft.trim(), "human");
    setDraft("");
  };

  const triggerAi = () => {
    setAiTyping(true);
    setTimeout(() => {
      setAiTyping(false);
      send("Absolutely — I can have it dispatched tomorrow morning with delivery by Friday afternoon. Want me to generate the payment link?", "ai");
    }, 1800);
  };

  return (
    <div className="flex h-full">
      {/* Lead list */}
      <aside className="w-80 shrink-0 border-r border-border bg-card/40 flex flex-col">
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
              onClick={() => setActiveId(l.id)}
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
      <section className="flex-1 flex flex-col min-w-0 bg-background">
        <header className="h-16 border-b border-border px-5 flex items-center gap-3 bg-card/40 backdrop-blur-xl">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-foreground to-foreground/70 text-background grid place-items-center text-xs font-semibold">
            {active.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium truncate">{active.name}</span>
              <StatusBadge status={active.status} />
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <ChannelIcon channel={active.channel} /> {active.product}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setAiOn(!aiOn)} className={`relative inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ring-1 ${
              aiOn ? "bg-ai/10 text-ai ring-ai/20" : "bg-secondary text-muted-foreground ring-border"
            }`}>
              {aiOn ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
              {aiOn ? "AI Replying" : "Human Mode"}
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-xl bg-won/10 text-won px-3 py-2 text-xs font-medium ring-1 ring-won/20 hover:bg-won/15 transition">
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark won
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          {active.messages.map((m) => <ChatBubble key={m.id} m={m} />)}
          {aiTyping && (
            <div className="flex items-end gap-2">
              <div className="h-7 w-7 rounded-full bg-ai/10 text-ai grid place-items-center"><Bot className="h-3.5 w-3.5" /></div>
              <div className="glass rounded-2xl rounded-bl-md px-4 py-3 inline-flex items-center gap-1">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border bg-card/50 backdrop-blur-xl p-4">
          {aiOn && (
            <div className="mb-3 flex items-center gap-2 text-xs text-ai">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="font-medium">AI suggestion ready</span>
              <button onClick={triggerAi} className="ml-auto inline-flex items-center gap-1 rounded-lg bg-ai/10 hover:bg-ai/15 px-2.5 py-1 font-medium ring-1 ring-ai/20 transition">
                Auto-send <ChevronRight className="h-3 w-3" />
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
        </div>
      </section>

      {/* CRM pane */}
      <aside className="hidden xl:flex w-80 shrink-0 border-l border-border bg-card/40 flex-col overflow-auto">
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

        <div className="p-5 space-y-4">
          <CrmRow icon={<Wallet className="h-3.5 w-3.5" />} label="Budget" value={active.crm.budget} />
          <CrmRow icon={<Clock3 className="h-3.5 w-3.5" />} label="Timeline" value={active.crm.timeline} />
          <CrmRow icon={<Wallet className="h-3.5 w-3.5 text-won" />} label="Customer LTV" value={`$${active.crm.ltv.toLocaleString()}`} />

          <CrmList icon={<ThumbsUp className="h-3.5 w-3.5 text-won" />} label="Drivers" items={active.crm.drivers} tone="won" />
          <CrmList icon={<ShieldAlert className="h-3.5 w-3.5 text-hot" />} label="Roadblocks" items={active.crm.roadblocks} tone="hot" />
        </div>

        <div className="mt-auto p-5 border-t border-border">
          <button className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-foreground text-background py-2.5 text-sm font-medium hover:opacity-90 transition">
            <Link2 className="h-4 w-4" /> Generate payment link
          </button>
          <button className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-secondary text-foreground py-2.5 text-sm font-medium hover:bg-accent transition">
            <Target className="h-4 w-4" /> Add to campaign
          </button>
        </div>
      </aside>
    </div>
  );
}

function ChatBubble({ m }: { m: Message }) {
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
      <div className={`max-w-[70%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm ${
        isAi ? "bg-ai/10 text-foreground ring-1 ring-ai/20" : "bg-foreground text-background"
      }`}>
        {isAi && (
          <div className="flex items-center gap-1 text-[10px] font-medium text-ai mb-1">
            <Bot className="h-3 w-3" /> ConvAI
          </div>
        )}
        {m.text}
      </div>
      <div className={`h-7 w-7 rounded-full grid place-items-center ${isAi ? "bg-ai/10 text-ai" : "bg-foreground text-background"}`}>
        {isAi ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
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
