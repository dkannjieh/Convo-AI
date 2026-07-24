import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  MessageCircle,
  Instagram,
  Mail,
  Upload,
  ClipboardPaste,
  Store,
  Compass,
  Zap,
  Heart,
} from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Get started — ConvAI" },
      { name: "description", content: "Set up your ConvAI workspace in four quick steps: business, channels, catalog, and AI persona." },
      { property: "og:title", content: "Get started — ConvAI" },
      { property: "og:description", content: "Set up your AI revenue engine in four quick steps." },
    ],
  }),
  component: OnboardingWizard,
});

type Persona = "consultative" | "direct" | "empathetic";
type ChannelKey = "whatsapp" | "instagram" | "email";

const industries = ["Appliances", "Furniture", "Electronics", "Services"] as const;

const steps = [
  { n: 1, label: "Business" },
  { n: 2, label: "Channels" },
  { n: 3, label: "Catalog" },
  { n: 4, label: "AI persona" },
];

function OnboardingWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [business, setBusiness] = useState("");
  const [industry, setIndustry] = useState<string>("");

  const [connected, setConnected] = useState<Record<ChannelKey, boolean>>({
    whatsapp: false,
    instagram: false,
    email: false,
  });

  const [catalogMode, setCatalogMode] = useState<"paste" | "upload">("paste");
  const [catalogText, setCatalogText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);

  const [persona, setPersona] = useState<Persona>("consultative");

  const canNext =
    (step === 1 && business.trim() && industry) ||
    (step === 2 && Object.values(connected).some(Boolean)) ||
    (step === 3 && (catalogText.trim().length > 0 || fileName)) ||
    step === 4;

  const finish = () => navigate({ to: "/" });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-6 py-10">
        {/* Brand */}
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 grid place-items-center text-white text-xs font-semibold">
              AC
            </div>
            <span className="text-sm font-semibold text-slate-900">ConvAI</span>
          </Link>
          <button onClick={finish} className="text-sm text-slate-500 hover:text-slate-900 transition">
            Skip for now
          </button>
        </div>

        {/* Progress */}
        <div className="mb-10">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => {
              const active = step === s.n;
              const done = step > s.n;
              return (
                <div key={s.n} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center gap-2 min-w-0">
                    <div
                      className={[
                        "h-8 w-8 rounded-full grid place-items-center text-xs font-semibold transition",
                        done
                          ? "bg-emerald-500 text-white"
                          : active
                          ? "bg-slate-900 text-white ring-4 ring-slate-900/10"
                          : "bg-white text-slate-400 border border-slate-200",
                      ].join(" ")}
                    >
                      {done ? <Check className="h-4 w-4" /> : s.n}
                    </div>
                    <span
                      className={[
                        "text-[11px] font-medium",
                        active ? "text-slate-900" : done ? "text-emerald-600" : "text-slate-400",
                      ].join(" ")}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className="flex-1 h-px mx-2 bg-slate-200 relative -mt-5">
                      <div
                        className="absolute inset-y-0 left-0 bg-emerald-500 transition-all"
                        style={{ width: step > s.n ? "100%" : "0%" }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8">
          {step === 1 && (
            <StepBusiness
              business={business}
              setBusiness={setBusiness}
              industry={industry}
              setIndustry={setIndustry}
            />
          )}
          {step === 2 && <StepChannels connected={connected} setConnected={setConnected} />}
          {step === 3 && (
            <StepCatalog
              mode={catalogMode}
              setMode={setCatalogMode}
              text={catalogText}
              setText={setCatalogText}
              fileName={fileName}
              setFileName={setFileName}
            />
          )}
          {step === 4 && <StepPersona persona={persona} setPersona={setPersona} />}
        </div>

        {/* Footer nav */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent transition"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          {step < 4 ? (
            <button
              onClick={() => canNext && setStep((s) => s + 1)}
              disabled={!canNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 transition shadow-sm"
            >
              Continue
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={finish}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-sm font-semibold hover:opacity-95 transition shadow-sm"
            >
              <Sparkles className="h-4 w-4" />
              Launch workspace
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 1 ---------- */
function StepBusiness({
  business,
  setBusiness,
  industry,
  setIndustry,
}: {
  business: string;
  setBusiness: (v: string) => void;
  industry: string;
  setIndustry: (v: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
        <Store className="h-3.5 w-3.5" />
        Step 1 of 4
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        Tell us about your business
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        We'll use this to personalize your AI's tone and product knowledge.
      </p>

      <div className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Business name</label>
          <input
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            placeholder="Acme Furniture Co."
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-400 focus:bg-white outline-none transition"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Industry</label>
          <div className="relative">
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full appearance-none px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-400 focus:bg-white outline-none transition pr-10"
            >
              <option value="">Select industry…</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90 h-4 w-4 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 2 ---------- */
function StepChannels({
  connected,
  setConnected,
}: {
  connected: Record<ChannelKey, boolean>;
  setConnected: React.Dispatch<React.SetStateAction<Record<ChannelKey, boolean>>>;
}) {
  const channels: {
    key: ChannelKey;
    name: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
  }[] = [
    { key: "whatsapp", name: "WhatsApp Business", desc: "Auto-reply to DMs and product questions.", icon: MessageCircle, tint: "text-emerald-600 bg-emerald-50" },
    { key: "instagram", name: "Instagram", desc: "Handle story replies, DMs, and comments.", icon: Instagram, tint: "text-pink-600 bg-pink-50" },
    { key: "email", name: "Email", desc: "Forward sales@ and let AI qualify inbound.", icon: Mail, tint: "text-indigo-600 bg-indigo-50" },
  ];

  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
        <Zap className="h-3.5 w-3.5" />
        Step 2 of 4
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        Connect a channel
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Pick where your customers already message you. You can add more later.
      </p>

      <div className="mt-8 space-y-3">
        {channels.map((c) => {
          const isOn = connected[c.key];
          return (
            <div
              key={c.key}
              className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition"
            >
              <div className={`h-11 w-11 rounded-xl grid place-items-center ${c.tint}`}>
                <c.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-900">{c.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{c.desc}</div>
              </div>
              <button
                onClick={() => setConnected((p) => ({ ...p, [c.key]: !p[c.key] }))}
                className={[
                  "px-3.5 py-2 rounded-lg text-xs font-semibold transition",
                  isOn
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-900 text-white hover:bg-slate-800",
                ].join(" ")}
              >
                {isOn ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" />
                    Connected
                  </span>
                ) : (
                  "Connect"
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Step 3 ---------- */
function StepCatalog({
  mode,
  setMode,
  text,
  setText,
  fileName,
  setFileName,
}: {
  mode: "paste" | "upload";
  setMode: (m: "paste" | "upload") => void;
  text: string;
  setText: (v: string) => void;
  fileName: string | null;
  setFileName: (v: string | null) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
        <ClipboardPaste className="h-3.5 w-3.5" />
        Step 3 of 4
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        Add your price list
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Paste a list or upload a spreadsheet. Your AI will quote from this catalog.
      </p>

      <div className="mt-6 inline-flex p-1 rounded-xl bg-slate-100">
        <button
          onClick={() => setMode("paste")}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
            mode === "paste" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
          }`}
        >
          Paste text
        </button>
        <button
          onClick={() => setMode("upload")}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
            mode === "upload" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
          }`}
        >
          Upload file
        </button>
      </div>

      <div className="mt-4">
        {mode === "paste" ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            placeholder={"Milano 3-Seater Sofa — $3,200 — In stock\nLinden Modular Sectional — $1,890 — 5-day ship\nHarbor Loft Loveseat — $749 — In stock"}
            className="w-full px-3.5 py-3 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-400 focus:bg-white outline-none transition font-mono"
          />
        ) : (
          <label className="flex flex-col items-center justify-center gap-2 p-10 rounded-xl border-2 border-dashed border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition cursor-pointer">
            <Upload className="h-6 w-6 text-slate-400" />
            <div className="text-sm font-medium text-slate-700">
              {fileName ?? "Drop a CSV or Excel file, or click to browse"}
            </div>
            <div className="text-xs text-slate-500">Up to 10 MB — we'll parse it for you</div>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            />
          </label>
        )}
      </div>
    </div>
  );
}

/* ---------- Step 4 ---------- */
function StepPersona({ persona, setPersona }: { persona: Persona; setPersona: (p: Persona) => void }) {
  const options: {
    key: Persona;
    name: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    sample: string;
  }[] = [
    {
      key: "consultative",
      name: "Consultative",
      desc: "Asks questions, guides the buyer, recommends thoughtfully.",
      icon: Compass,
      sample: "Great question — before I recommend, what room is this for?",
    },
    {
      key: "direct",
      name: "Direct",
      desc: "Cuts to the point. Best for high-intent, ready-to-buy leads.",
      icon: Zap,
      sample: "The Milano 3-seater is $3,200 in stock. Want a payment link?",
    },
    {
      key: "empathetic",
      name: "Empathetic",
      desc: "Warm, patient tone. Great for high-consideration purchases.",
      icon: Heart,
      sample: "Totally understand — buying a sofa is a big decision. Take your time.",
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
        <Sparkles className="h-3.5 w-3.5" />
        Step 4 of 4
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        Pick your default AI persona
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        This shapes how your AI opens conversations. You can fine-tune later in AI Brain.
      </p>

      <div className="mt-6 grid gap-3">
        {options.map((o) => {
          const active = persona === o.key;
          return (
            <button
              key={o.key}
              onClick={() => setPersona(o.key)}
              className={[
                "text-left p-4 rounded-xl border transition",
                active
                  ? "border-slate-900 bg-slate-900/[0.03] ring-2 ring-slate-900/10"
                  : "border-slate-200 hover:border-slate-300",
              ].join(" ")}
            >
              <div className="flex items-start gap-3">
                <div
                  className={[
                    "h-10 w-10 rounded-xl grid place-items-center shrink-0",
                    active ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600",
                  ].join(" ")}
                >
                  <o.icon className="h-4.5 w-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-semibold text-slate-900">{o.name}</div>
                    {active && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{o.desc}</div>
                  <div className="mt-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-lg px-3 py-2 italic">
                    "{o.sample}"
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
