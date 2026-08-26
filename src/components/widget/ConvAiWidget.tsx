/**
 * Standalone, embeddable ConvAI website chat widget.
 *
 * Fully self-contained: inline styles only (no Tailwind / app design tokens),
 * no app imports, and all data flows through the public /api/public/widget/*
 * endpoints. Drop it into any React app, or embed it on any website through
 * the generated <script> snippet (which loads /widget in an iframe).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type WidgetMessage = { id: string; from: "lead" | "ai" | "human"; text: string; at: string };

export type ConvAiWidgetProps = {
  /** Public widget key of the business workspace. */
  widgetKey: string;
  /** Origin hosting the ConvAI API. Defaults to the current origin. */
  apiBase?: string;
  /** Accent color for the bubble and visitor messages. */
  accent?: string;
  /** Header title shown before the business name loads. */
  title?: string;
  greeting?: string;
  /** Start expanded (used by the iframe embed). */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const STORAGE_KEY = "convai_visitor_token";

function readVisitorToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID().replace(/-/g, "")
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    window.localStorage.setItem(STORAGE_KEY, token);
    return token;
  } catch {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export function ConvAiWidget({
  widgetKey,
  apiBase,
  accent = "#2563eb",
  title = "Chat with us",
  greeting = "Hi! Ask me anything about our products, pricing or availability.",
  defaultOpen = false,
  onOpenChange,
}: ConvAiWidgetProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [token, setToken] = useState("");
  const [businessName, setBusinessName] = useState<string | null>(null);
  const [messages, setMessages] = useState<WidgetMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const base = useMemo(
    () => (apiBase ?? (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, ""),
    [apiBase],
  );

  useEffect(() => setToken(readVisitorToken()), []);

  useEffect(() => {
    if (!open || !token || !widgetKey) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(
          `${base}/api/public/widget/history?widget_key=${encodeURIComponent(widgetKey)}&visitor_token=${encodeURIComponent(token)}`,
        );
        const json = (await res.json()) as { business_name?: string; messages?: WidgetMessage[]; error?: string };
        if (cancelled) return;
        if (json.error) {
          setError(json.error);
          return;
        }
        setBusinessName(json.business_name ?? null);
        setMessages(json.messages ?? []);
      } catch {
        if (!cancelled) setError("Couldn't reach the chat service.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, token, widgetKey, base]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const toggle = useCallback(
    (next: boolean) => {
      setOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  async function send() {
    const text = draft.trim();
    if (!text || typing || !token) return;
    setDraft("");
    setError(null);
    const optimistic: WidgetMessage = {
      id: `local-${Date.now()}`,
      from: "lead",
      text,
      at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setTyping(true);
    const startedAt = Date.now();
    try {
      const res = await fetch(`${base}/api/public/widget/message`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          widget_key: widgetKey,
          visitor_token: token,
          message: text,
          page_url: typeof document !== "undefined" ? document.referrer || null : null,
        }),
      });
      const json = (await res.json()) as {
        visitor?: WidgetMessage;
        reply?: WidgetMessage | null;
        human_takeover?: boolean;
        error?: string;
      };

      // Keep the typing indicator visible long enough to feel human.
      const elapsed = Date.now() - startedAt;
      if (elapsed < 900) await new Promise((r) => setTimeout(r, 900 - elapsed));

      if (!res.ok || json.error) {
        setError(json.error ?? "Message couldn't be sent.");
        return;
      }
      setMessages((prev) => {
        const next = prev.map((m) => (m.id === optimistic.id && json.visitor ? json.visitor : m));
        return json.reply ? [...next, json.reply] : next;
      });
      if (json.human_takeover) {
        setError("A team member has been notified and will reply here shortly.");
      }
    } catch {
      setError("Couldn't reach the chat service.");
    } finally {
      setTyping(false);
      inputRef.current?.focus();
    }
  }

  const panel: React.CSSProperties = {
    width: "min(380px, calc(100vw - 32px))",
    height: "min(560px, calc(100vh - 32px))",
    display: "flex",
    flexDirection: "column",
    background: "#ffffff",
    borderRadius: 18,
    overflow: "hidden",
    boxShadow: "0 24px 60px rgba(15,23,42,.22), 0 2px 8px rgba(15,23,42,.08)",
    border: "1px solid rgba(15,23,42,.08)",
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: "#0f172a",
  };

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12 }}>
      {open && (
        <div style={panel} role="dialog" aria-label="Chat with us">
          <div
            style={{
              padding: "14px 16px",
              background: accent,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                height: 32,
                width: 32,
                borderRadius: 999,
                background: "rgba(255,255,255,.2)",
                display: "grid",
                placeItems: "center",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {(businessName ?? "C").slice(0, 1).toUpperCase()}
            </div>
            <div style={{ lineHeight: 1.2, flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {businessName ?? title}
              </div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Answers in seconds · powered by AI</div>
            </div>
            <button
              onClick={() => toggle(false)}
              aria-label="Close chat"
              style={{
                background: "rgba(255,255,255,.18)",
                border: "none",
                color: "#fff",
                height: 28,
                width: 28,
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>

          <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: 16, background: "#f8fafc" }}>
            <Bubble from="ai" accent={accent} text={greeting} />
            {messages.map((m) => (
              <Bubble key={m.id} from={m.from} accent={accent} text={m.text} />
            ))}
            {typing && (
              <div style={{ display: "flex", gap: 4, padding: "8px 12px", width: "fit-content", background: "#fff", borderRadius: 14, border: "1px solid rgba(15,23,42,.08)" }}>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    style={{
                      height: 6,
                      width: 6,
                      borderRadius: 999,
                      background: "#94a3b8",
                      animation: "convaiPulse 1s infinite ease-in-out",
                      animationDelay: `${i * 0.15}s`,
                    }}
                  />
                ))}
              </div>
            )}
            {error && (
              <div style={{ marginTop: 10, fontSize: 12, color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "8px 10px" }}>
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
            style={{ display: "flex", gap: 8, padding: 12, borderTop: "1px solid rgba(15,23,42,.08)", background: "#fff" }}
          >
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your message…"
              aria-label="Your message"
              style={{
                flex: 1,
                minWidth: 0,
                fontSize: 14,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid rgba(15,23,42,.14)",
                outline: "none",
                background: "#f8fafc",
                color: "#0f172a",
              }}
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing}
              style={{
                background: accent,
                color: "#fff",
                border: "none",
                borderRadius: 12,
                padding: "10px 14px",
                fontSize: 13,
                fontWeight: 600,
                cursor: draft.trim() && !typing ? "pointer" : "not-allowed",
                opacity: draft.trim() && !typing ? 1 : 0.55,
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      {!open && (
        <button
          onClick={() => toggle(true)}
          aria-label="Open chat"
          style={{
            height: 56,
            width: 56,
            borderRadius: 999,
            background: accent,
            color: "#fff",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 12px 28px rgba(37,99,235,.35)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      )}

      <style>{`@keyframes convaiPulse{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}`}</style>
    </div>
  );
}

function Bubble({ from, text, accent }: { from: WidgetMessage["from"]; text: string; accent: string }) {
  const isVisitor = from === "lead";
  return (
    <div style={{ display: "flex", justifyContent: isVisitor ? "flex-end" : "flex-start", marginBottom: 10 }}>
      <div style={{ maxWidth: "82%" }}>
        {!isVisitor && (
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: ".06em", color: "#64748b", marginBottom: 3 }}>
            {from === "ai" ? "AI assistant" : "Team"}
          </div>
        )}
        <div
          style={{
            fontSize: 14,
            lineHeight: 1.45,
            padding: "9px 12px",
            borderRadius: 14,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            background: isVisitor ? accent : "#fff",
            color: isVisitor ? "#fff" : "#0f172a",
            border: isVisitor ? "none" : "1px solid rgba(15,23,42,.08)",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
}

export default ConvAiWidget;
