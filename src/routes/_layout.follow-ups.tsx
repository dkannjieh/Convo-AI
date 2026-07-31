import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarClock, Clock, Snowflake, Send, Pencil, Check, Sparkles, MessageSquare, ChevronRight, Loader2 } from "lucide-react";
import { useLeads, useSequences, useUpdateSequence, useUpdateLead, type SequenceStep } from "@/lib/data/workspace";

export const Route = createFileRoute("/_layout/follow-ups")({
  head: () => ({
    meta: [
      { title: "Follow-Ups — ConvAI" },
      { name: "description", content: "Automated nudges for warm leads and cart abandoners — timed to close before they go cold." },
    ],
  }),
  component: FollowUpsPage,
});

function hoursSince(iso: string | null): number {
  if (!iso) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 3600000));
}

function humanDuration(hours: number): string {
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

const channelLabel: Record<string, string> = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  email: "Email",
  website: "Website",
};

function FollowUpsPage() {
  const { data: dbLeads, isLoading } = useLeads();
  const { data: sequences } = useSequences();
  const updateSequence = useUpdateSequence();
  const updateLead = useUpdateLead();

  const sequence = sequences?.[0];
  const [steps, setSteps] = useState<SequenceStep[]>([]);
  const [editing, setEditing] = useState<number | null>(null);

  useEffect(() => {
    if (sequence) setSteps(sequence.cadence ?? []);
  }, [sequence]);

  const quietLeads = (dbLeads ?? [])
    .filter((l) => l.status !== "customer")
    .map((l) => {
      const hoursSilent = hoursSince(l.last_activity_at);
      return {
        id: l.id,
        name: l.name,
        avatar: l.avatar ?? l.name.slice(0, 2).toUpperCase(),
        product: l.product ?? "—",
        score: l.score,
        tone: (l.score >= 80 ? "hot" : l.score >= 40 ? "warm" : "cold") as "hot" | "warm" | "cold",
        hoursSilent,
        silentFor: humanDuration(hoursSilent),
        step: Math.min(3, Math.max(1, l.follow_up_step || 1)),
        stepSentAgo: l.follow_up_last_sent_at
          ? `sent ${humanDuration(hoursSince(l.follow_up_last_sent_at))} ago`
          : "not sent yet",
        channel: channelLabel[l.channel] ?? l.channel,
      };
    })
    .sort((a, b) => b.hoursSilent - a.hoursSilent);

  const aboutToGoCold = quietLeads.filter((l) => l.hoursSilent >= 48 && l.hoursSilent < 144).length;
  const recoveredRevenue = (dbLeads ?? [])
    .filter((l) => l.status === "customer")
    .reduce((sum, l) => sum + Number(l.ltv ?? 0), 0);

  const commitSteps = (next: SequenceStep[]) => {
    setSteps(next);
    if (sequence) updateSequence.mutate({ id: sequence.id, cadence: next });
  };

  const sendNext = (leadId: string, step: number) => {
    updateLead.mutate({
      id: leadId,
      follow_up_step: Math.min(3, step + 1),
      follow_up_last_sent_at: new Date().toISOString(),
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading follow-ups…
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="mb-6 flex items-baseline justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Follow-ups</h1>
          <p className="text-sm text-muted-foreground mt-1">ConvAI keeps every warm lead moving — nudged at the right time, in your voice.</p>
        </div>
        <button className="inline-flex items-center gap-1.5 text-sm font-medium rounded-lg bg-primary text-primary-foreground px-3 py-1.5 hover:opacity-90 transition">
          <Send className="h-3.5 w-3.5" /> New sequence
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* About to go cold — hero card */}
        <section className="bento p-6 col-span-12 lg:col-span-8 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-60"
               style={{ background: "radial-gradient(80% 60% at 100% 0%, color-mix(in oklab, var(--color-hot) 12%, transparent), transparent 60%)" }} />
          <div className="relative flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-hot mb-1">
                <Snowflake className="h-3.5 w-3.5" /> This week
              </div>
              <div className="flex items-baseline gap-3">
                <div className="text-5xl font-semibold tracking-tight tabular-nums">{aboutToGoCold}</div>
                <div className="text-sm text-muted-foreground">leads about to go cold</div>
              </div>
              <p className="text-sm text-muted-foreground mt-2 max-w-md leading-relaxed">
                These leads have been silent for 2–5 days. ConvAI will send the next follow-up automatically — or you can jump in.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-sm font-medium rounded-lg bg-secondary hover:bg-accent px-3 py-1.5 transition">Preview messages</button>
              <button className="inline-flex items-center gap-1.5 text-sm font-medium rounded-lg bg-ai text-background px-3 py-1.5 hover:opacity-90 transition">
                <Sparkles className="h-3.5 w-3.5" /> Send all now
              </button>
            </div>
          </div>
        </section>

        {/* Quick stats */}
        <section className="col-span-12 lg:col-span-4 grid grid-cols-2 gap-4">
          <div className="bento p-4">
            <div className="text-xs text-muted-foreground">In sequence</div>
            <div className="text-2xl font-semibold tracking-tight tabular-nums mt-1">{quietLeads.length}</div>
            <div className="text-[11px] text-muted-foreground mt-1">active leads</div>
          </div>
          <div className="bento p-4">
            <div className="text-xs text-muted-foreground">Reply rate</div>
            <div className="text-2xl font-semibold tracking-tight tabular-nums mt-1 text-won">31%</div>
            <div className="text-[11px] text-muted-foreground mt-1">last 30 days</div>
          </div>
          <div className="bento p-4 col-span-2">
            <div className="text-xs text-muted-foreground">Recovered revenue</div>
            <div className="text-2xl font-semibold tracking-tight tabular-nums mt-1">${recoveredRevenue.toLocaleString()}</div>
            <div className="text-[11px] text-muted-foreground mt-1">from follow-up replies this month</div>
          </div>
        </section>

        {/* Quiet leads list */}
        <section className="bento p-6 col-span-12 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Clock className="h-3.5 w-3.5" /> Quiet leads
              </div>
              <h2 className="text-lg font-semibold tracking-tight">Silent & in sequence</h2>
            </div>
            <button className="text-xs font-medium text-muted-foreground hover:text-foreground transition">View all</button>
          </div>

          <div className="mt-4 space-y-2">
            {quietLeads.length === 0 && (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No quiet leads right now — every conversation is active.
              </div>
            )}
            {quietLeads.map((l) => (
              <div key={l.id} className="group rounded-xl border border-border p-3.5 hover:border-ring/40 hover:bg-accent/30 transition flex items-center gap-3">
                <div className={`h-9 w-9 shrink-0 rounded-full grid place-items-center text-xs font-medium ${
                  l.tone === "hot" ? "bg-hot/10 text-hot" : l.tone === "warm" ? "bg-warm/15 text-warm" : "bg-cold/15 text-cold"
                }`}>
                  {l.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{l.name}</span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ring-1 ${
                      l.tone === "hot" ? "bg-hot/10 text-hot ring-hot/20" : l.tone === "warm" ? "bg-warm/10 text-warm ring-warm/20" : "bg-cold/10 text-cold ring-cold/20"
                    }`}>Score {l.score}</span>
                    <span className="text-[11px] text-muted-foreground">· {l.channel}</span>
                  </div>
                  <div className="text-xs text-muted-foreground truncate mt-0.5">{l.product}</div>
                </div>
                <div className="hidden sm:block text-right shrink-0">
                  <div className="text-xs font-medium">Step {l.step} of 3</div>
                  <div className="text-[11px] text-muted-foreground">{l.stepSentAgo}</div>
                </div>
                <div className="shrink-0 text-right w-14">
                  <div className="text-xs font-medium tabular-nums">{l.silentFor}</div>
                  <div className="text-[11px] text-muted-foreground">silent</div>
                </div>
                <button
                  onClick={() => sendNext(l.id, l.step)}
                  className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1 text-xs font-medium rounded-lg bg-secondary hover:bg-accent px-2.5 py-1.5"
                >
                  Send next <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Sequence builder */}
        <section className="bento p-6 col-span-12 lg:col-span-5">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <CalendarClock className="h-3.5 w-3.5" /> Default sequence
              </div>
              <h2 className="text-lg font-semibold tracking-tight">Cadence & templates</h2>
              <p className="text-sm text-muted-foreground mt-1">Edit the message ConvAI sends at each step.</p>
            </div>
          </div>

          <ol className="mt-4 relative">
            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" aria-hidden />
            {steps.map((s, idx) => (
              <li key={s.id} className="relative pl-10 pb-4 last:pb-0">
                <div className="absolute left-0 top-1 h-8 w-8 rounded-full bg-ai-soft text-ai grid place-items-center text-xs font-semibold ring-4 ring-background">
                  {s.id}
                </div>
                <div className="rounded-xl border border-border p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium">{s.label}</div>
                      <div className="text-[11px] text-muted-foreground">Sent {idx === 0 ? "after last reply" : `after step ${idx}`} · <span className="text-foreground/80 font-medium">{s.delay}</span></div>
                    </div>
                    <button
                      onClick={() => { if (editing === s.id) commitSteps(steps); setEditing(editing === s.id ? null : s.id); }}
                      className="inline-flex items-center gap-1 text-xs font-medium rounded-md bg-secondary hover:bg-accent px-2 py-1 transition"
                    >
                      {editing === s.id ? <><Check className="h-3 w-3" /> Done</> : <><Pencil className="h-3 w-3" /> Edit</>}
                    </button>
                  </div>

                  {editing === s.id ? (
                    <textarea
                      value={s.template}
                      onChange={(e) => setSteps((prev) => prev.map((p) => p.id === s.id ? { ...p, template: e.target.value } : p))}
                      onBlur={() => commitSteps(steps)}
                      rows={3}
                      className="mt-3 w-full text-sm rounded-lg bg-background border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring/30 leading-relaxed"
                    />
                  ) : (
                    <div className="mt-3 rounded-lg bg-secondary/60 px-3 py-2 text-sm text-foreground/80 leading-relaxed flex gap-2">
                      <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                      <span>{s.template}</span>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Placeholders: <code className="text-foreground/80">{"{{first_name}}"}</code>, <code className="text-foreground/80">{"{{product}}"}</code></span>
            <button className="font-medium text-ai hover:opacity-80 transition">+ Add step</button>
          </div>
        </section>
      </div>
    </div>
  );
}
