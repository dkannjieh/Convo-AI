import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Users, Flame, Clock, DollarSign, Sparkles, ShieldCheck, TrendingUp } from "lucide-react";
import { insights, leads } from "@/lib/mock-data";
import { StatusBadge, ChannelIcon } from "@/components/app/StatusBadge";

export const Route = createFileRoute("/_layout/")({
  head: () => ({
    meta: [
      { title: "Dashboard — ConvAI" },
      { name: "description", content: "Your AI-powered revenue command center: leads, hot opportunities, time saved, and customer LTV." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Revenue command center</h1>
          <p className="text-sm text-muted-foreground mt-1">Your AI closed 7 conversations and qualified 12 leads while you were away.</p>
        </div>
        <div className="hidden sm:flex glass rounded-xl px-3 py-2 text-xs items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-won" /> Live · last sync 4s ago
        </div>
      </div>

      {/* Bento grid */}
      <div className="grid grid-cols-12 gap-4">
        <Stat
          icon={<Users className="h-4 w-4" />}
          label="Total leads"
          value="1,284"
          delta="+12.4%"
          sub="this month"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
        />
        <Stat
          icon={<Flame className="h-4 w-4 text-hot" />}
          label="Hot opportunities"
          value="38"
          delta="+9 today"
          sub="score > 80"
          accent="hot"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
        />
        <Stat
          icon={<Clock className="h-4 w-4 text-ai" />}
          label="Time saved by AI"
          value="42.7h"
          delta="this week"
          sub="≈ $2,135 in ops"
          accent="ai"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
        />
        <Stat
          icon={<DollarSign className="h-4 w-4 text-won" />}
          label="Customer LTV"
          value="$184,920"
          delta="+$12.4k"
          sub="repeat revenue"
          accent="won"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
        />

        {/* Tire-kicker shield */}
        <section className="bento p-6 col-span-12 lg:col-span-7 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-ai">
                <ShieldCheck className="h-3.5 w-3.5" /> AI Shield
              </div>
              <h3 className="mt-1 text-lg font-semibold tracking-tight">Tire-kickers filtered this week</h3>
              <p className="text-sm text-muted-foreground mt-1">Low-intent chats handled automatically — your inbox stays focused on buyers.</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-semibold tracking-tight">47</div>
              <div className="text-xs text-muted-foreground">of 119 inbound</div>
            </div>
          </div>

          <div className="mt-6">
            <div className="h-3 w-full rounded-full bg-secondary overflow-hidden flex">
              <div className="h-full bg-won" style={{ width: "32%" }} />
              <div className="h-full bg-warm" style={{ width: "28%" }} />
              <div className="h-full bg-cold" style={{ width: "16%" }} />
              <div className="h-full bg-muted-foreground/30" style={{ width: "24%" }} />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3 text-[11px]">
              <Legend color="bg-won" label="Customers" value="38" />
              <Legend color="bg-warm" label="Warm" value="33" />
              <Legend color="bg-cold" label="Cold" value="19" />
              <Legend color="bg-muted-foreground/30" label="Tire-kickers" value="29" />
            </div>
          </div>

          <div className="absolute -right-16 -bottom-16 h-56 w-56 rounded-full bg-gradient-to-br from-ai/10 to-transparent blur-2xl pointer-events-none" />
        </section>

        {/* AI Insights */}
        <section className="bento p-6 col-span-12 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-ai">
              <Sparkles className="h-3.5 w-3.5" /> AI Insights
            </div>
            <Link to="/insights" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <h3 className="mt-1 text-lg font-semibold tracking-tight">Suggested actions</h3>
          <div className="mt-4 space-y-3">
            {insights.map((i) => (
              <div key={i.id} className="group rounded-xl border border-border p-4 hover:border-ring/40 hover:bg-accent/40 transition">
                <div className="flex items-start gap-3">
                  <div className={`h-8 w-8 grid place-items-center rounded-lg shrink-0 ${
                    i.tone === "ai" ? "bg-ai/10 text-ai" : i.tone === "hot" ? "bg-hot/10 text-hot" : "bg-won/10 text-won"
                  }`}>
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium leading-snug">{i.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{i.body}</div>
                    <button className="mt-2 text-xs font-medium text-foreground inline-flex items-center gap-1 group-hover:gap-1.5 transition-all">
                      {i.cta} <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hottest leads */}
        <section className="bento p-6 col-span-12 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold tracking-tight">Hottest leads right now</h3>
            <Link to="/inbox" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5">
              Open inbox <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {leads.filter((l) => l.score >= 60).slice(0, 5).map((l) => (
              <Link
                key={l.id}
                to="/inbox"
                search={{ id: l.id }}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent transition group"
              >
                <Avatar initials={l.avatar} score={l.score} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{l.name}</span>
                    <ChannelIcon channel={l.channel} className="h-3 w-3 text-muted-foreground" />
                    <StatusBadge status={l.status} />
                  </div>
                  <div className="text-xs text-muted-foreground truncate mt-0.5">{l.lastMessage} · {l.product}</div>
                </div>
                <ScoreBar score={l.score} />
                <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition" />
              </Link>
            ))}
          </div>
        </section>

        {/* Revenue chart */}
        <section className="bento p-6 col-span-12 lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-medium text-won">
            <TrendingUp className="h-3.5 w-3.5" /> Revenue
          </div>
          <h3 className="mt-1 text-lg font-semibold tracking-tight">AI-attributed</h3>
          <div className="text-3xl font-semibold tracking-tight mt-3">$42,180</div>
          <div className="text-xs text-muted-foreground">+18.2% vs last month</div>
          <Sparkline />
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-secondary/70 p-3">
              <div className="text-muted-foreground">Closed by AI</div>
              <div className="text-foreground font-semibold mt-1">$28,940</div>
            </div>
            <div className="rounded-lg bg-secondary/70 p-3">
              <div className="text-muted-foreground">Assisted</div>
              <div className="text-foreground font-semibold mt-1">$13,240</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, delta, sub, accent, className = "" }: {
  icon: React.ReactNode; label: string; value: string; delta: string; sub: string;
  accent?: "hot" | "ai" | "won"; className?: string;
}) {
  const accentCls = accent === "hot" ? "text-hot" : accent === "ai" ? "text-ai" : accent === "won" ? "text-won" : "text-muted-foreground";
  return (
    <div className={`bento p-5 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="h-8 w-8 rounded-lg bg-secondary grid place-items-center">{icon}</div>
        <span className={`text-xs font-medium ${accentCls}`}>{delta}</span>
      </div>
      <div className="mt-4 text-2xl font-semibold tracking-tight">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label} · <span className="text-foreground/50">{sub}</span></div>
    </div>
  );
}

function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto font-medium">{value}</span>
    </div>
  );
}

function Avatar({ initials, score }: { initials: string; score: number }) {
  const ring = score >= 80 ? "ring-hot/40" : score >= 60 ? "ring-warm/40" : "ring-border";
  return (
    <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-foreground to-foreground/70 text-background grid place-items-center text-xs font-semibold ring-2 ${ring}`}>
      {initials}
    </div>
  );
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? "bg-hot" : score >= 60 ? "bg-warm" : score >= 40 ? "bg-cold" : "bg-muted-foreground/40";
  return (
    <div className="hidden sm:flex items-center gap-2">
      <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs tabular-nums w-7 text-right text-muted-foreground">{score}</span>
    </div>
  );
}

function Sparkline() {
  const points = [10, 14, 12, 18, 22, 19, 26, 24, 30, 28, 34, 38];
  const max = Math.max(...points);
  const w = 240, h = 64;
  const step = w / (points.length - 1);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (p / max) * h}`).join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 w-full h-16">
      <defs>
        <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--won)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--won)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#g)" />
      <path d={path} fill="none" stroke="var(--won)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
