import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { campaigns, leads } from "@/lib/mock-data";
import {
  Plus,
  Mail,
  MessageCircle,
  Send,
  Users,
  TrendingUp,
  MousePointerClick,
  DollarSign,
  Smartphone,
  Gift,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";

export const Route = createFileRoute("/_layout/campaigns")({
  head: () => ({
    meta: [
      { title: "Campaigns — ConvAI" },
      {
        name: "description",
        content:
          "Broadcast retention campaigns to past customers and warm leads across Email, SMS, and WhatsApp. Track opens, clicks, and repeat-purchase revenue.",
      },
      { property: "og:title", content: "Campaigns — ConvAI" },
      {
        property: "og:description",
        content:
          "Compose broadcasts, review campaign analytics, and unlock referrals from won deals.",
      },
    ],
  }),
  component: Campaigns,
});

type Segment = "past" | "warm" | "custom";
type Channel = "email" | "sms" | "whatsapp";

const segmentMeta: Record<Segment, { label: string; size: number; blurb: string }> = {
  past: { label: "Past Customers", size: 412, blurb: "Bought at least once in the last 12 months." },
  warm: { label: "Warm Leads", size: 198, blurb: "Score 40–79, engaged in the last 30 days." },
  custom: { label: "Custom Segment", size: 84, blurb: "Build a filter from CRM fields." },
};

const channelMeta: Record<Channel, { label: string; icon: typeof Mail; hint: string }> = {
  email: { label: "Email", icon: Mail, hint: "Best for detailed offers & imagery" },
  sms: { label: "SMS", icon: Smartphone, hint: "Highest open rate, keep it short" },
  whatsapp: { label: "WhatsApp", icon: MessageCircle, hint: "Conversational, links & media OK" },
};

function Campaigns() {
  const [segment, setSegment] = useState<Segment>("past");
  const [channel, setChannel] = useState<Channel>("email");
  const [subject, setSubject] = useState("We miss you — 10% off your next order");
  const [body, setBody] = useState(
    "Hi {{first_name}},\n\nIt's been a while! As a thank-you for being part of the Acme family, here's 10% off anything in our new arrivals — just use LOYAL10 at checkout.\n\nReply to this message anytime and our AI concierge (or a real human) will help you find the perfect piece.",
  );

  const referralCustomers = leads.filter((l) => l.status === "customer" || l.crm.ltv >= 1200).slice(0, 4);

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Campaigns</h1>
          <p className="text-sm text-slate-500 mt-1">
            Broadcast retention offers, measure repeat revenue, unlock referrals.
          </p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3.5 py-2 text-sm font-medium hover:bg-slate-800 transition">
          <Plus className="h-4 w-4" /> New campaign
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-12 gap-4">
        <KPI icon={<Users className="h-4 w-4" />} label="Recipients reached" value="3,418" delta="+612 mo" />
        <KPI icon={<TrendingUp className="h-4 w-4 text-emerald-600" />} label="Avg open rate" value="61%" delta="+4.2 pts" accent="emerald" />
        <KPI icon={<MousePointerClick className="h-4 w-4 text-indigo-600" />} label="Avg click rate" value="24%" delta="+1.8 pts" accent="indigo" />
        <KPI icon={<DollarSign className="h-4 w-4 text-emerald-600" />} label="Repeat revenue" value="$25,930" delta="ROI 9.4×" accent="emerald" />
      </div>

      {/* Composer */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 grid place-items-center text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Broadcast composer</h2>
                <p className="text-[11px] text-slate-500">Draft a message, target a segment, pick a channel.</p>
              </div>
            </div>
            <button className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" /> Draft with AI
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* Segment */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Audience segment
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(Object.keys(segmentMeta) as Segment[]).map((s) => {
                  const m = segmentMeta[s];
                  const active = segment === s;
                  return (
                    <button
                      key={s}
                      onClick={() => setSegment(s)}
                      className={`text-left rounded-xl border p-3 transition ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{m.label}</span>
                        <span className={`text-[11px] font-medium ${active ? "text-white/70" : "text-slate-500"}`}>
                          {m.size.toLocaleString()}
                        </span>
                      </div>
                      <p className={`text-[11px] mt-1 leading-relaxed ${active ? "text-white/70" : "text-slate-500"}`}>
                        {m.blurb}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Channel */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Channel</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(channelMeta) as Channel[]).map((c) => {
                  const m = channelMeta[c];
                  const Icon = m.icon;
                  const active = channel === c;
                  return (
                    <button
                      key={c}
                      onClick={() => setChannel(c)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                        active
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{m.label}</span>
                      <span className="text-[11px] text-slate-500 hidden sm:inline">· {m.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            <div className="space-y-2">
              {channel === "email" && (
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Subject</label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                  />
                </div>
              )}
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Message</label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={channel === "sms" ? 4 : 7}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 leading-relaxed"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Merge tags: <code className="text-slate-700">{"{{first_name}}"}</code>,{" "}
                    <code className="text-slate-700">{"{{last_product}}"}</code>
                  </span>
                  <span>
                    {body.length} chars{channel === "sms" && ` · ${Math.ceil(body.length / 160)} SMS`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                Sending to{" "}
                <span className="font-semibold text-slate-900">{segmentMeta[segment].size.toLocaleString()}</span>{" "}
                recipients via <span className="font-semibold text-slate-900">{channelMeta[channel].label}</span>
              </div>
              <div className="flex gap-2">
                <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Save draft
                </button>
                <button className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800">
                  <Send className="h-3.5 w-3.5" /> Schedule broadcast
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="col-span-12 lg:col-span-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
            {channelMeta[channel].label} preview
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 grid place-items-center text-white text-[10px] font-semibold">
                AC
              </div>
              <div className="text-xs">
                <div className="font-semibold text-slate-900">Acme Furniture</div>
                <div className="text-slate-500 text-[10px]">
                  {channel === "email" ? "hello@acme.co" : "+1 (555) 010-2214"}
                </div>
              </div>
            </div>
            <div className="p-4">
              {channel === "email" && (
                <div className="text-sm font-semibold text-slate-900 mb-2">{subject}</div>
              )}
              <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{body}</div>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            Personalization tokens are rendered per-recipient at send time.
          </p>
        </div>
      </div>

      {/* Past campaigns */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Past & scheduled campaigns</h2>
            <p className="text-[11px] text-slate-500">Repeat-purchase revenue attributed within 30 days of send.</p>
          </div>
          <div className="flex gap-1 text-xs">
            <button className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium text-slate-700">All</button>
            <button className="px-2.5 py-1 rounded-lg text-slate-500 hover:bg-slate-100">Email</button>
            <button className="px-2.5 py-1 rounded-lg text-slate-500 hover:bg-slate-100">SMS</button>
            <button className="px-2.5 py-1 rounded-lg text-slate-500 hover:bg-slate-100">WhatsApp</button>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-slate-500 bg-slate-50/70">
            <tr className="text-left">
              <th className="px-5 py-3 font-medium">Campaign</th>
              <th className="px-4 py-3 font-medium">Segment</th>
              <th className="px-4 py-3 font-medium text-right">Sent</th>
              <th className="px-4 py-3 font-medium text-right">Open</th>
              <th className="px-4 py-3 font-medium text-right">Click</th>
              <th className="px-4 py-3 font-medium text-right">Repeat revenue</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c, i) => (
              <tr
                key={c.id}
                className={`hover:bg-slate-50 transition ${i !== campaigns.length - 1 ? "border-b border-slate-100" : ""}`}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-slate-100 grid place-items-center text-slate-600">
                      {i % 3 === 0 ? (
                        <Mail className="h-4 w-4" />
                      ) : i % 3 === 1 ? (
                        <MessageCircle className="h-4 w-4" />
                      ) : (
                        <Smartphone className="h-4 w-4" />
                      )}
                    </div>
                    <span className="font-medium text-slate-900">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-slate-500">{c.segment}</td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">{c.sent.toLocaleString()}</td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">{c.openRate}%</td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">{c.clickRate}%</td>
                <td className="px-4 py-4 text-right tabular-nums font-semibold text-emerald-600">
                  ${c.revenue.toLocaleString()}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${
                      c.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-indigo-50 text-indigo-700 ring-indigo-200"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" /> {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Referrals */}
      <ReferralsSection customers={referralCustomers} />
    </div>
  );
}

function ReferralsSection({ customers }: { customers: typeof leads }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (id: string) => {
    setCopied(id);
    setTimeout(() => setCopied(null), 1200);
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 grid place-items-center text-white">
            <Gift className="h-3.5 w-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Referral prompts</h2>
            <p className="text-[11px] text-slate-500">
              Customers eligible for a referral ask after a Won deal — trigger the AI to send a personalized prompt.
            </p>
          </div>
        </div>
        <div className="text-xs text-slate-500">
          Projected referral revenue this month:{" "}
          <span className="font-semibold text-emerald-600">$3,840</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-5">
        {customers.map((c) => (
          <div
            key={c.id}
            className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 flex flex-col"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white grid place-items-center text-xs font-semibold">
                {c.avatar}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">{c.name}</div>
                <div className="text-[11px] text-slate-500 truncate">{c.product}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-white border border-slate-200 px-2 py-1.5">
                <div className="text-slate-500">LTV</div>
                <div className="font-semibold text-slate-900 tabular-nums">${c.crm.ltv.toLocaleString()}</div>
              </div>
              <div className="rounded-lg bg-white border border-slate-200 px-2 py-1.5">
                <div className="text-slate-500">Won</div>
                <div className="font-semibold text-slate-900">{c.lastAt} ago</div>
              </div>
            </div>
            <div className="mt-3 rounded-lg bg-slate-900 text-white text-[11px] px-2.5 py-1.5 flex items-center justify-between">
              <span className="font-mono tracking-wider">REF-{c.id.toUpperCase()}-15</span>
              <button
                onClick={() => copy(c.id)}
                className="inline-flex items-center gap-1 text-white/80 hover:text-white"
              >
                {copied === c.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
            <button className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 text-white px-3 py-1.5 text-xs font-medium hover:bg-emerald-700 transition">
              <Send className="h-3 w-3" /> Send referral prompt
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function KPI({
  icon,
  label,
  value,
  delta,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delta: string;
  accent?: "emerald" | "indigo";
}) {
  const acc =
    accent === "emerald" ? "text-emerald-600" : accent === "indigo" ? "text-indigo-600" : "text-slate-500";
  return (
    <div className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="h-8 w-8 rounded-lg bg-slate-100 grid place-items-center">{icon}</div>
        <span className={`text-xs font-medium ${acc}`}>{delta}</span>
      </div>
      <div className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}
