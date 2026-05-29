import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, ArrowUpRight, Brain, Zap, MessageSquareHeart } from "lucide-react";
import { insights } from "@/lib/mock-data";

export const Route = createFileRoute("/_layout/insights")({
  head: () => ({
    meta: [
      { title: "AI Insights — ConvAI" },
      { name: "description", content: "Proactive AI suggestions, persona tuning, and proactive hooks that turn 'just looking' into closed deals." },
    ],
  }),
  component: Insights,
});

const personas = [
  { id: "consultative", name: "Consultative", desc: "Helpful, question-based. Great for premium products with longer decision cycles.", icon: Brain },
  { id: "direct", name: "Direct", desc: "Urgency and scarcity. Best for time-sensitive offers and hot inventory.", icon: Zap },
  { id: "empathetic", name: "Empathetic", desc: "Warm, nurturing, polite. Ideal for first-time buyers and service inquiries.", icon: MessageSquareHeart },
];

function Insights() {
  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">AI insights & brain</h1>
        <p className="text-sm text-muted-foreground mt-1">Tune the AI's voice and let it suggest your next revenue move.</p>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <section className="bento p-6 col-span-12 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-medium text-ai mb-1"><Sparkles className="h-3.5 w-3.5" /> Suggested by AI</div>
          <h2 className="text-lg font-semibold tracking-tight">Next best actions</h2>
          <div className="mt-4 space-y-3">
            {insights.map((i) => (
              <div key={i.id} className="group rounded-xl border border-border p-4 hover:border-ring/40 hover:bg-accent/40 transition">
                <div className="flex items-start gap-3">
                  <div className={`h-8 w-8 grid place-items-center rounded-lg shrink-0 ${
                    i.tone === "ai" ? "bg-ai/10 text-ai" : i.tone === "hot" ? "bg-hot/10 text-hot" : "bg-won/10 text-won"
                  }`}>
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium leading-snug">{i.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{i.body}</div>
                  </div>
                  <button className="text-xs font-medium text-foreground inline-flex items-center gap-1 shrink-0 rounded-lg bg-secondary px-2.5 py-1.5 hover:bg-accent transition">
                    {i.cta} <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bento p-6 col-span-12 lg:col-span-5">
          <h2 className="text-lg font-semibold tracking-tight">Proactive hooks</h2>
          <p className="text-sm text-muted-foreground mt-1">Triggers the AI deploys to convert "just looking" into purchases.</p>
          <div className="mt-4 space-y-3">
            {[
              { trig: "User says \"just looking\"", action: "Offer 15% chat-only discount, valid 24h" },
              { trig: "Mentions a competitor", action: "Surface price-match policy + free delivery" },
              { trig: "Abandons after viewing price", action: "Send 0% financing breakdown" },
              { trig: "Asks \"can you do better?\"", action: "Bundle accessory at cost as goodwill" },
            ].map((h, i) => (
              <div key={i} className="rounded-xl bg-secondary/60 p-3.5 text-sm">
                <div className="text-xs text-muted-foreground">When</div>
                <div className="font-medium">{h.trig}</div>
                <div className="mt-2 text-xs text-muted-foreground">AI does</div>
                <div className="text-sm text-ai font-medium">{h.action}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bento p-6 col-span-12">
          <h2 className="text-lg font-semibold tracking-tight">Persona & tone</h2>
          <p className="text-sm text-muted-foreground mt-1">Choose how ConvAI talks to your customers. Switch any time.</p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {personas.map((p, idx) => {
              const active = idx === 0;
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  className={`text-left rounded-xl border p-5 transition ${
                    active ? "border-ring/50 ring-1 ring-ring/20 bg-ai-soft/30" : "border-border hover:border-ring/40 hover:bg-accent/40"
                  }`}
                >
                  <div className={`h-9 w-9 rounded-lg grid place-items-center ${active ? "bg-ai text-background" : "bg-secondary text-foreground"}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="font-medium">{p.name}</span>
                    {active && <span className="text-[10px] font-medium text-ai bg-ai/10 px-1.5 py-0.5 rounded-full ring-1 ring-ai/20">Active</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
