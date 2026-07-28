import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Users,
  Flame,
  Clock,
  DollarSign,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Mail,
  MessageSquare,
  Zap,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { useLeads } from "@/lib/data/workspace";

export const Route = createFileRoute("/_layout/")({
  head: () => ({
    meta: [
      { title: "Dashboard — ConvAI" },
      {
        name: "description",
        content:
          "Your AI-powered revenue command center: leads, hot opportunities, time saved, customer LTV and ROI at a glance.",
      },
    ],
  }),
  component: Dashboard,
});

// ---------- mock (non-KPI) data ----------
const HOURLY_RATE = 25;
const TIME_SAVED_HOURS = 42.7;
const AI_REVENUE = 28940;

const insights: {
  id: string;
  title: string;
  body: string;
  cta: string;
  tone: "blue" | "red" | "emerald";
  icon: LucideIcon;
}[] = [
  {
    id: "i1",
    title: "12 past customers haven't bought in 6 months",
    body: "Send a reactivation campaign with a 10% loyalty code. Projected revenue: $4,200 based on prior response rates.",
    cta: "Launch campaign",
    tone: "blue",
    icon: Mail,
  },
  {
    id: "i2",
    title: "3 hot leads waiting on payment links",
    body: "Amelia, Priya and Marcus all asked to buy in the last hour. Generate Stripe links to close today.",
    cta: "Review leads",
    tone: "red",
    icon: Zap,
  },
  {
    id: "i3",
    title: "Warm leads cooling on Instagram DMs",
    body: "8 warm leads haven't replied in 48h. Trigger a soft-nudge with free shipping to reopen the thread.",
    cta: "Send nudge",
    tone: "emerald",
    icon: MessageSquare,
  },
];

// ---------- page ----------
function Dashboard() {
  const timeSavedValue = Math.round(TIME_SAVED_HOURS * HOURLY_RATE);
  const { data: leads, isLoading } = useLeads();

  const totalLeads = leads?.length ?? 0;
  const hotOpps = leads?.filter((l) => l.score >= 80).length ?? 0;
  const tireKickers = leads?.filter((l) => l.status === "tire-kicker").length ?? 0;
  const customers = leads?.filter((l) => l.status === "customer").length ?? 0;
  const warm = leads?.filter((l) => l.status === "warm").length ?? 0;
  const cold = leads?.filter((l) => l.status === "cold").length ?? 0;
  const totalLtv = leads?.reduce((s, l) => s + Number(l.ltv ?? 0), 0) ?? 0;
  const totalInbound = totalLeads;
  const deflectionPct = totalInbound > 0 ? Math.round((tireKickers / totalInbound) * 100) : 0;
  const pct = (n: number) => (totalInbound > 0 ? `${(n / totalInbound) * 100}%` : "0%");

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Revenue command center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isLoading
              ? "Loading your workspace…"
              : `You have ${totalLeads} lead${totalLeads === 1 ? "" : "s"} across all channels.`}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white/70 backdrop-blur border border-slate-200/70 px-3 py-1.5 text-xs text-slate-600 shadow-sm">
          {isLoading ? (
            <Loader2 className="h-3 w-3 animate-spin text-slate-500" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          )}
          Live · workspace synced
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* KPI row */}
        <Stat
          icon={Users}
          label="Total leads"
          value={totalLeads.toLocaleString()}
          delta="all-time"
          sub="across channels"
          accent="blue"
        />
        <Stat
          icon={Flame}
          label="Hot opportunities"
          value={hotOpps.toLocaleString()}
          delta="score ≥ 80"
          sub="ready to close"
          accent="red"
        />
        <Stat
          icon={Clock}
          label="Time saved by AI"
          value={`${TIME_SAVED_HOURS}h`}
          delta="this month"
          sub={`≈ $${timeSavedValue.toLocaleString()} @ $${HOURLY_RATE}/hr`}
          accent="amber"
        />
        <Stat
          icon={DollarSign}
          label="Total customer LTV"
          value={`$${totalLtv.toLocaleString()}`}
          delta={`${customers} customer${customers === 1 ? "" : "s"}`}
          sub="lifetime value"
          accent="emerald"
        />


        {/* ROI panel */}
        <section className="col-span-12 lg:col-span-7 bento p-6 relative overflow-hidden">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" /> ROI this month
          </div>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            What ConvAI made you
          </h3>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <RoiBlock
              tone="emerald"
              label="Revenue from AI-initiated conversations"
              value={`$${AI_REVENUE.toLocaleString()}`}
              foot="42 deals closed · avg $689"
            />
            <RoiBlock
              tone="blue"
              label="Value of time saved"
              value={`$${timeSavedValue.toLocaleString()}`}
              foot={`${TIME_SAVED_HOURS}h × $${HOURLY_RATE}/hr operator time`}
            />
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200/70 p-4 flex items-center gap-4">
            <div className="text-xs text-slate-500 uppercase tracking-wider">Combined impact</div>
            <div className="ml-auto text-right">
              <div className="text-2xl font-semibold tracking-tight text-slate-900">
                ${(AI_REVENUE + timeSavedValue).toLocaleString()}
              </div>
              <div className="text-xs text-emerald-600 font-medium">9.4× return on ConvAI</div>
            </div>
          </div>

          <div className="absolute -right-16 -bottom-20 h-56 w-56 rounded-full bg-emerald-200/40 blur-3xl pointer-events-none" />
        </section>

        {/* Tire-kicker filtering */}
        <section className="col-span-12 lg:col-span-5 bento p-6 relative overflow-hidden">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600">
            <ShieldCheck className="h-3.5 w-3.5" /> AI Shield
          </div>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            Tire-kickers handled automatically
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Low-intent chats the AI qualified and closed out — your inbox stays focused on buyers.
          </p>

          <div className="mt-5 flex items-end justify-between">
            <div>
              <div className="text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {tireKickers}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                of {totalInbound} inbound this week
              </div>
            </div>
            <div className="text-right text-xs">
              <div className="text-slate-500">Deflection rate</div>
              <div className="text-lg font-semibold text-blue-600">
                {deflectionPct}%
              </div>
            </div>
          </div>

          <div className="mt-5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
            <div className="h-full bg-emerald-500" style={{ width: pct(customers) }} />
            <div className="h-full bg-amber-400" style={{ width: pct(warm) }} />
            <div className="h-full bg-blue-400" style={{ width: pct(cold) }} />
            <div className="h-full bg-slate-300" style={{ width: pct(tireKickers) }} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-y-2 gap-x-4 text-[11px]">
            <Legend color="bg-emerald-500" label="Customers" value={String(customers)} />
            <Legend color="bg-amber-400" label="Warm" value={String(warm)} />
            <Legend color="bg-blue-400" label="Cold" value={String(cold)} />
            <Legend color="bg-slate-300" label="Tire-kickers" value={String(tireKickers)} />
          </div>
        </section>


        {/* AI Insights */}
        <section className="col-span-12 bento p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-blue-600">
                <Sparkles className="h-3.5 w-3.5" /> AI Insights
              </div>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
                Suggested actions
              </h3>
            </div>
            <button className="text-xs text-slate-500 hover:text-slate-900 inline-flex items-center gap-0.5 transition">
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {insights.map((i) => (
              <InsightCard key={i.id} insight={i} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// ---------- pieces ----------
type Accent = "blue" | "red" | "emerald" | "amber";

const accentText: Record<Accent, string> = {
  blue: "text-blue-600",
  red: "text-red-600",
  emerald: "text-emerald-600",
  amber: "text-amber-600",
};
const accentBg: Record<Accent, string> = {
  blue: "bg-blue-50 text-blue-600",
  red: "bg-red-50 text-red-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
};

function Stat({
  icon: Icon,
  label,
  value,
  delta,
  sub,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta: string;
  sub: string;
  accent: Accent;
}) {
  return (
    <div className="col-span-6 lg:col-span-3 bento p-5">
      <div className="flex items-center justify-between">
        <div className={`h-9 w-9 rounded-xl grid place-items-center ${accentBg[accent]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className={`text-xs font-medium ${accentText[accent]}`}>{delta}</span>
      </div>
      <div className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {value}
      </div>
      <div className="text-xs text-slate-500 mt-1">
        {label} · <span className="text-slate-400">{sub}</span>
      </div>
    </div>
  );
}

function RoiBlock({
  tone,
  label,
  value,
  foot,
}: {
  tone: Accent;
  label: string;
  value: string;
  foot: string;
}) {
  const ring =
    tone === "emerald"
      ? "from-emerald-50 to-white ring-emerald-100"
      : "from-blue-50 to-white ring-blue-100";
  return (
    <div className={`rounded-xl bg-gradient-to-br ${ring} ring-1 p-4`}>
      <div className="text-xs text-slate-500 leading-snug">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {value}
      </div>
      <div className={`text-[11px] mt-1 font-medium ${accentText[tone]}`}>{foot}</div>
    </div>
  );
}

function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      <span className="text-slate-500">{label}</span>
      <span className="ml-auto font-medium text-slate-700 tabular-nums">{value}</span>
    </div>
  );
}

function InsightCard({
  insight,
}: {
  insight: {
    title: string;
    body: string;
    cta: string;
    tone: "blue" | "red" | "emerald";
    icon: LucideIcon;
  };
}) {
  const Icon = insight.icon;
  return (
    <div className="group rounded-xl border border-slate-200 bg-slate-50/60 p-4 hover:border-slate-300 hover:bg-white hover:shadow-sm transition">
      <div className={`h-9 w-9 rounded-xl grid place-items-center ${accentBg[insight.tone]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="mt-3 text-sm font-medium leading-snug text-slate-900">
        {insight.title}
      </div>
      <div className="text-xs text-slate-500 mt-1.5 leading-relaxed">{insight.body}</div>
      <button
        className={`mt-3 inline-flex items-center gap-1 text-xs font-medium ${accentText[insight.tone]} group-hover:gap-1.5 transition-all`}
      >
        {insight.cta} <ArrowUpRight className="h-3 w-3" />
      </button>
    </div>
  );
}
