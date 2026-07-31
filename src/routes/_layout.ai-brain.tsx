import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Brain, Zap, MessageSquareHeart, Upload, Check, ShieldCheck, Package, Plus, Search, Loader2 } from "lucide-react";
import { useWorkspace, useCatalog, useUpdateWorkspace, useCreateCatalogItem } from "@/lib/data/workspace";


export const Route = createFileRoute("/_layout/ai-brain")({
  head: () => ({
    meta: [
      { title: "AI Brain — ConvAI" },
      { name: "description", content: "Configure the AI's persona, product knowledge and approval guardrails." },
    ],
  }),
  component: AiBrainPage,
});

const personas = [
  {
    id: "consultative",
    name: "Consultative",
    icon: Brain,
    tagline: "Helpful, question-based",
    desc: "Asks smart discovery questions before recommending. Best for premium products and longer decision cycles.",
    sample: "\"Happy to help — quick one: is this for a formal living room or somewhere the kids hang out?\"",
  },
  {
    id: "direct",
    name: "Direct",
    icon: Zap,
    tagline: "Urgency & scarcity",
    desc: "Leads with offers, stock levels and deadlines. Best for time-sensitive promos and hot inventory.",
    sample: "\"Only 2 left in cognac and the free-delivery window closes Friday — want me to hold one?\"",
  },
  {
    id: "empathetic",
    name: "Empathetic",
    icon: MessageSquareHeart,
    tagline: "Warm & nurturing",
    desc: "Reassuring, low-pressure tone. Ideal for first-time buyers, service inquiries and higher-ticket items.",
    sample: "\"Totally understand — it's a big decision. Let's take it step by step, no rush at all.\"",
  },
];

const statusLabel = (s: string) =>
  s === "in_stock" ? "In stock" : s === "low_stock" ? "Low stock" : "Out of stock";

function AiBrainPage() {
  const { data: workspace } = useWorkspace();
  const { data: items, isLoading: catalogLoading } = useCatalog();
  const updateWorkspace = useUpdateWorkspace();
  const createItem = useCreateCatalogItem();

  const [persona, setPersona] = useState("consultative");
  const [approval, setApproval] = useState(true);
  const [threshold, setThreshold] = useState(15);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!workspace) return;
    setPersona(workspace.ai_persona ?? "consultative");
    setApproval(workspace.require_discount_approval ?? true);
    setThreshold(workspace.discount_threshold ?? 15);
  }, [workspace]);

  const save = (patch: Record<string, unknown>) => {
    if (!workspace) return;
    updateWorkspace.mutate({ id: workspace.id, ...patch });
  };

  const choosePersona = (id: string) => { setPersona(id); save({ ai_persona: id }); };
  const toggleApproval = () => { const v = !approval; setApproval(v); save({ require_discount_approval: v }); };
  const commitThreshold = (v: number) => { setThreshold(v); save({ discount_threshold: v }); };

  const addProduct = () => {
    if (!workspace) return;
    const name = window.prompt("Product name");
    if (!name) return;
    const price = Number(window.prompt("Price", "0") ?? 0);
    const stock = Number(window.prompt("Stock on hand", "0") ?? 0);
    createItem.mutate({
      workspace_id: workspace.id,
      name,
      price: Number.isFinite(price) ? price : 0,
      stock: Number.isFinite(stock) ? stock : 0,
      stock_status: stock === 0 ? "out_of_stock" : stock <= 3 ? "low_stock" : "in_stock",
    });
  };

  const rows = (items ?? [])
    .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
    .map((r) => ({ id: r.id, name: r.name, price: Number(r.price), stock: r.stock, status: statusLabel(r.stock_status) }));



  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">AI Brain</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure how ConvAI talks, what it knows, and when it needs your approval.</p>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Persona */}
        <section className="bento p-6 col-span-12">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Persona & tone</h2>
              <p className="text-sm text-muted-foreground mt-1">Pick the voice ConvAI uses across every channel. Switch any time.</p>
            </div>
            <span className="text-xs text-muted-foreground">Applies to WhatsApp, Instagram, Web & Email</span>
          </div>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
            {personas.map((p) => {
              const active = persona === p.id;
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  onClick={() => choosePersona(p.id)}
                  className={`text-left rounded-xl border p-5 transition relative ${
                    active ? "border-ring/50 ring-1 ring-ring/20 bg-ai-soft/30" : "border-border hover:border-ring/40 hover:bg-accent/40"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`h-9 w-9 rounded-lg grid place-items-center ${active ? "bg-ai text-background" : "bg-secondary text-foreground"}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    {active && (
                      <span className="text-[10px] font-medium text-ai bg-ai/10 px-2 py-0.5 rounded-full ring-1 ring-ai/20 inline-flex items-center gap-1">
                        <Check className="h-3 w-3" /> Active
                      </span>
                    )}
                  </div>
                  <div className="mt-3 font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.tagline}</div>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{p.desc}</p>
                  <div className="mt-3 rounded-lg bg-secondary/60 px-3 py-2 text-xs italic text-foreground/80 leading-relaxed">
                    {p.sample}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Knowledge base */}
        <section className="bento p-6 col-span-12 lg:col-span-8">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Package className="h-3.5 w-3.5" /> Knowledge base
              </div>
              <h2 className="text-lg font-semibold tracking-tight">Product catalog</h2>
              <p className="text-sm text-muted-foreground mt-1">What ConvAI can recommend, quote and check stock on.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search catalog"
                  className="pl-7 pr-3 py-1.5 text-sm rounded-lg bg-secondary/60 border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 w-52"
                />
              </div>
              <button className="inline-flex items-center gap-1.5 text-sm font-medium rounded-lg bg-primary text-primary-foreground px-3 py-1.5 hover:opacity-90 transition">
                <Upload className="h-3.5 w-3.5" /> Upload catalog
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs text-muted-foreground">
                <tr>
                  <th className="text-left font-medium px-4 py-2.5">Product</th>
                  <th className="text-right font-medium px-4 py-2.5">Price</th>
                  <th className="text-right font-medium px-4 py-2.5">Stock</th>
                  <th className="text-left font-medium px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className={i !== rows.length - 1 ? "border-b border-border" : ""}>
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3 text-right tabular-nums">${r.price.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{r.stock}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ring-1 ${
                          r.status === "In stock"
                            ? "bg-won/10 text-won ring-won/20"
                            : r.status === "Low stock"
                            ? "bg-warm/10 text-warm ring-warm/20"
                            : "bg-hot/10 text-hot ring-hot/20"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {catalogLoading && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" /> Loading catalog…
                    </td>
                  </tr>
                )}
                {!catalogLoading && rows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">{query ? `No products match "${query}".` : "No products yet — add one to teach ConvAI your catalog."}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <button onClick={addProduct} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition">
            <Plus className="h-3.5 w-3.5" /> Add product manually
          </button>
        </section>

        {/* Guardrails */}
        <section className="bento p-6 col-span-12 lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
            <ShieldCheck className="h-3.5 w-3.5" /> Guardrails
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Approval rules</h2>
          <p className="text-sm text-muted-foreground mt-1">Stay in control of discounts and custom quotes.</p>

          <div className="mt-5 rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium">Require my approval before AI sends discounts or custom quotes</div>
                <div className="text-xs text-muted-foreground mt-1">You'll get a push + inbox notification to approve or reject.</div>
              </div>
              <button
                onClick={toggleApproval}
                aria-pressed={approval}
                className={`shrink-0 relative w-10 h-6 rounded-full transition ${approval ? "bg-ai" : "bg-secondary border border-border"}`}
              >
                <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${approval ? "translate-x-4" : ""}`} />
              </button>
            </div>

            <div className={`mt-4 rounded-lg bg-secondary/60 p-3 transition ${approval ? "opacity-100" : "opacity-50 pointer-events-none"}`}>
              <label className="text-xs font-medium text-muted-foreground">Auto-approve discounts under</label>
              <div className="mt-2 flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    onBlur={(e) => commitThreshold(Number(e.target.value))}
                    className="w-full pl-3 pr-8 py-2 text-sm rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 tabular-nums"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                </div>
                <span className="text-xs text-muted-foreground">threshold</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Anything above <span className="font-medium text-foreground">{threshold}%</span> off list price will wait for your approval before being sent.
              </p>
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-ai-soft/40 border border-ai/15 p-3.5 text-xs text-foreground/80 leading-relaxed">
            <span className="font-medium text-ai">Tip.</span> Owners typically set this to 10–15% for physical goods so the AI can close smaller deals without waking you up.
          </div>
        </section>
      </div>
    </div>
  );
}
