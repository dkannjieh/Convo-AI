import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Code2, Copy, Globe, Settings as SettingsIcon } from "lucide-react";
import { toast } from "sonner";

import { useWorkspace } from "@/lib/data/workspace";

export const Route = createFileRoute("/_layout/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ConvAI" },
      { name: "description", content: "Workspace settings and your embeddable website chat widget snippet." },
      { property: "og:title", content: "ConvAI Settings" },
      { property: "og:description", content: "Copy your website chat widget snippet and manage your workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { data: workspace, isLoading } = useWorkspace();
  const [copied, setCopied] = useState<string | null>(null);

  const widgetKey = (workspace as { widget_key?: string } | null | undefined)?.widget_key ?? "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const snippet = useMemo(
    () =>
      widgetKey
        ? `<script src="${origin}/api/public/widget/embed?key=${widgetKey}" async></script>`
        : "",
    [origin, widgetKey],
  );

  const previewUrl = widgetKey ? `${origin}/widget?key=${widgetKey}` : "";

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast.error("Couldn't copy — select the text manually.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center ring-1 ring-primary/20">
          <SettingsIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">
            {workspace?.name ? `${workspace.name} workspace` : "Your workspace"} · channels, widget and integrations.
          </p>
        </div>
      </header>

      <section className="bento p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-xl bg-ai/10 text-ai grid place-items-center ring-1 ring-ai/20 shrink-0">
            <Globe className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">Website chat widget</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Paste this one line before <code>&lt;/body&gt;</code> on your website. Visitors get a floating chat bubble;
              every message lands in your ConvAI Inbox as a real lead, and the AI replies grounded in your catalog
              (unless Human Takeover is on).
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="h-24 rounded-xl bg-secondary animate-pulse" />
        ) : !widgetKey ? (
          <p className="text-xs text-muted-foreground">No widget key on this workspace yet.</p>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-900 text-slate-100 p-3.5 text-[12px] font-mono overflow-x-auto relative">
              <pre className="whitespace-pre-wrap break-all pr-10">{snippet}</pre>
              <button
                onClick={() => void copy(snippet, "Embed snippet")}
                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-[11px] font-medium hover:bg-white/20 transition"
              >
                {copied === "Embed snippet" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied === "Embed snippet" ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 text-primary px-3 py-2 text-xs font-medium ring-1 ring-primary/20 hover:bg-primary/15 transition"
              >
                <Globe className="h-3.5 w-3.5" /> Preview widget
              </a>
              <button
                onClick={() => void copy(widgetKey, "Widget key")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary text-foreground px-3 py-2 text-xs font-medium ring-1 ring-border hover:bg-accent transition"
              >
                <Code2 className="h-3.5 w-3.5" /> Copy widget key
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="bento p-5">
        <h2 className="text-sm font-semibold">Channels, billing & team</h2>
        <p className="text-xs text-muted-foreground mt-1">
          WhatsApp, Instagram and email connections, branding, billing and teammate invites land here next.
        </p>
      </section>
    </div>
  );
}
