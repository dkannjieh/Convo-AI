import { createFileRoute } from "@tanstack/react-router";
import { campaigns } from "@/lib/mock-data";
import { Plus, Mail, MessageCircle, TrendingUp, Users, MousePointerClick, DollarSign } from "lucide-react";

export const Route = createFileRoute("/_layout/campaigns")({
  head: () => ({
    meta: [
      { title: "Campaigns — ConvAI" },
      { name: "description", content: "Broadcast retention campaigns via email and SMS to past customers, warm leads, and VIPs. Track ROI in real time." },
    ],
  }),
  component: Campaigns,
});

function Campaigns() {
  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Retention campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">Bring buyers back. Track every dollar.</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-foreground text-background px-3.5 py-2 text-sm font-medium hover:opacity-90 transition">
          <Plus className="h-4 w-4" /> New campaign
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-6">
        <KPI icon={<Users className="h-4 w-4" />} label="Recipients reached" value="3,418" delta="+612 this month" />
        <KPI icon={<TrendingUp className="h-4 w-4 text-won" />} label="Avg open rate" value="61%" delta="+4.2 pts" accent="won" />
        <KPI icon={<MousePointerClick className="h-4 w-4 text-ai" />} label="Avg click rate" value="24%" delta="+1.8 pts" accent="ai" />
        <KPI icon={<DollarSign className="h-4 w-4 text-won" />} label="Attributed revenue" value="$25,930" delta="ROI 9.4×" accent="won" />
      </div>

      <div className="bento overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold tracking-tight">Active & scheduled</h2>
          <div className="flex gap-1 text-xs">
            <button className="px-2.5 py-1 rounded-lg bg-secondary font-medium">All</button>
            <button className="px-2.5 py-1 rounded-lg text-muted-foreground hover:bg-accent">Email</button>
            <button className="px-2.5 py-1 rounded-lg text-muted-foreground hover:bg-accent">SMS</button>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground bg-secondary/40">
            <tr className="text-left">
              <th className="px-6 py-3 font-medium">Campaign</th>
              <th className="px-4 py-3 font-medium">Segment</th>
              <th className="px-4 py-3 font-medium text-right">Sent</th>
              <th className="px-4 py-3 font-medium text-right">Open</th>
              <th className="px-4 py-3 font-medium text-right">Click</th>
              <th className="px-4 py-3 font-medium text-right">Revenue</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c, i) => (
              <tr key={c.id} className={`hover:bg-accent/50 transition ${i !== campaigns.length - 1 ? "border-b border-border" : ""}`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-secondary grid place-items-center">
                      {i % 2 === 0 ? <Mail className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
                    </div>
                    <span className="font-medium">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-muted-foreground">{c.segment}</td>
                <td className="px-4 py-4 text-right tabular-nums">{c.sent.toLocaleString()}</td>
                <td className="px-4 py-4 text-right tabular-nums">{c.openRate}%</td>
                <td className="px-4 py-4 text-right tabular-nums">{c.clickRate}%</td>
                <td className="px-4 py-4 text-right tabular-nums font-medium text-won">${c.revenue.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${
                    c.status === "Active" ? "bg-won/10 text-won ring-won/20" : "bg-ai/10 text-ai ring-ai/20"
                  }`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" /> {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KPI({ icon, label, value, delta, accent }: { icon: React.ReactNode; label: string; value: string; delta: string; accent?: "won" | "ai" }) {
  const acc = accent === "won" ? "text-won" : accent === "ai" ? "text-ai" : "text-muted-foreground";
  return (
    <div className="bento p-5 col-span-12 sm:col-span-6 lg:col-span-3">
      <div className="flex items-center justify-between">
        <div className="h-8 w-8 rounded-lg bg-secondary grid place-items-center">{icon}</div>
        <span className={`text-xs font-medium ${acc}`}>{delta}</span>
      </div>
      <div className="mt-4 text-2xl font-semibold tracking-tight">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}
