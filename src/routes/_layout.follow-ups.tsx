import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarClock, Clock, Snowflake, Send, Pencil, Check, Sparkles, MessageSquare, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_layout/follow-ups")({
  head: () => ({
    meta: [
      { title: "Follow-Ups — ConvAI" },
      { name: "description", content: "Automated nudges for warm leads and cart abandoners — timed to close before they go cold." },
    ],
  }),
  component: FollowUpsPage,
});

type QuietLead = {
  id: string;
  name: string;
  avatar: string;
  product: string;
  score: number;
  tone: "hot" | "warm" | "cold";
  silentFor: string;
  hoursSilent: number;
  step: 1 | 2 | 3;
  stepSentAgo: string;
  channel: "WhatsApp" | "Instagram" | "Email";
};

const quietLeads: QuietLead[] = [
  { id: "q1", name: "Amelia Rivera", avatar: "AR", product: "Milano 3-Seater Sofa", score: 92, tone: "hot", silentFor: "18h", hoursSilent: 18, step: 1, stepSentAgo: "18 hours ago", channel: "WhatsApp" },
  { id: "q2", name: "Marcus Chen", avatar: "MC", product: "LG C3 77\" OLED", score: 64, tone: "warm", silentFor: "3d", hoursSilent: 72, step: 2, stepSentAgo: "sent 3 days ago", channel: "Instagram" },
  { id: "q3", name: "Jordan Blake", avatar: "JB", product: "Linden Sectional", score: 34, tone: "cold", silentFor: "6d", hoursSilent: 144, step: 3, stepSentAgo: "sent 6 days ago", channel: "Instagram" },
  { id: "q4", name: "Renée Osei", avatar: "RO", product: "Bosch 800 Dishwasher", score: 71, tone: "warm", silentFor: "2d", hoursSilent: 48, step: 2, stepSentAgo: "sent 2 days ago", channel: "Email" },
  { id: "q5", name: "Tomás Herrera", avatar: "TH", product: "Breville Oracle Touch", score: 58, tone: "warm", silentFor: "4d", hoursSilent: 96, step: 2, stepSentAgo: "sent 4 days ago", channel: "WhatsApp" },
  { id: "q6", name: "Nadia Petrov", avatar: "NP", product: "Harbor Loft Loveseat", score: 41, tone: "cold", silentFor: "5d", hoursSilent: 120, step: 3, stepSentAgo: "sent 5 days ago", channel: "Email" },
];

type Step = { id: number; label: string; delay: string; template: string };

const initialSteps: Step[] = [
  {
    id: 1,
    label: "Gentle nudge",
    delay: "24 hours",
    template: "Hey {{first_name}} — just checking you saw my last note on the {{product}}. Any questions I can answer?",
  },
  {
    id: 2,
    label: "Add value",
    delay: "3 days",
    template: "Hi {{first_name}}, thought this might help — the {{product}} qualifies for free white-glove delivery this week. Want me to reserve one?",
  },
  {
    id: 3,
    label: "Last call",
    delay: "7 days",
    template: "{{first_name}}, closing your file unless I hear back. If timing's off, no worries — reply PAUSE and I'll circle back next month.",
  },
];

function FollowUpsPage() {
  const [steps, setSteps] = useState<Step[]>(initialSteps);
  const [editing, setEditing] = useState<number | null>(null);

  const aboutToGoCold = quietLeads.filter((l) => l.hoursSilent >= 48 && l.hoursSilent < 144).length;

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
            <div className="text-2xl font-semibold tracking-tight tabular-nums mt-1">$6,420</div>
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
                <button className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1 text-xs font-medium rounded-lg bg-secondary hover:bg-accent px-2.5 py-1.5">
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
                      onClick={() => setEditing(editing === s.id ? null : s.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium rounded-md bg-secondary hover:bg-accent px-2 py-1 transition"
                    >
                      {editing === s.id ? <><Check className="h-3 w-3" /> Done</> : <><Pencil className="h-3 w-3" /> Edit</>}
                    </button>
                  </div>

                  {editing === s.id ? (
                    <textarea
                      value={s.template}
                      onChange={(e) => setSteps((prev) => prev.map((p) => p.id === s.id ? { ...p, template: e.target.value } : p))}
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
