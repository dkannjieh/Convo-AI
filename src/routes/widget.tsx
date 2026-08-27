import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { ConvAiWidget } from "@/components/widget/ConvAiWidget";

/**
 * Standalone host page for the embeddable widget.
 * Loaded inside an iframe by the embed snippet: /widget?key=<widget_key>
 */
export const Route = createFileRoute("/widget")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "ConvAI Chat Widget" },
      { name: "description", content: "Embeddable AI sales chat widget for ConvAI businesses." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WidgetHost,
});

function WidgetHost() {
  const [params, setParams] = useState<URLSearchParams | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setParams(new URLSearchParams(window.location.search));
  }, []);

  const widgetKey = params?.get("key") ?? "";
  const accent = params?.get("accent") ?? "#2563eb";
  const embedded = useMemo(() => {
    try {
      return typeof window !== "undefined" && window.parent !== window;
    } catch {
      return false;
    }
  }, []);

  // Tell the parent page how big the iframe should be.
  useEffect(() => {
    if (!embedded) return;
    window.parent.postMessage({ source: "convai-widget", type: open ? "open" : "closed" }, "*");
  }, [open, embedded]);

  if (!params) return null;

  if (!widgetKey) {
    return (
      <div style={{ padding: 24, fontFamily: "ui-sans-serif, system-ui", fontSize: 14, color: "#0f172a" }}>
        Missing <code>?key=</code> widget key.
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "flex-end",
        padding: embedded ? 0 : 20,
        background: embedded ? "transparent" : "#f8fafc",
      }}
    >
      <ConvAiWidget widgetKey={widgetKey} accent={accent} onOpenChange={setOpen} />
    </div>
  );
}
