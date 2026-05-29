import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Inbox, Megaphone, Sparkles, Settings, Bot } from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inbox", label: "AI Inbox", icon: Inbox },
  { to: "/campaigns", label: "Campaigns", icon: Megaphone },
  { to: "/insights", label: "AI Insights", icon: Sparkles },
];

export function Sidebar() {
  const { location } = useRouterState();
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-card/60 backdrop-blur-xl">
      <div className="px-5 py-5 flex items-center gap-2.5">
        <div className="h-9 w-9 rounded-xl bg-foreground text-background grid place-items-center shadow-sm">
          <Bot className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="font-semibold tracking-tight">ConvAI</div>
          <div className="text-[11px] text-muted-foreground">Revenue Engine</div>
        </div>
      </div>

      <nav className="px-3 mt-2 flex flex-col gap-1">
        {nav.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto p-3">
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-ai">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-ai opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ai" />
            </span>
            AI Online
          </div>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Handling 4 active chats. Auto-replies within 2s, humanized tone.
          </p>
        </div>
        <button className="mt-3 w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
          <Settings className="h-4 w-4" /> Settings
        </button>
      </div>
    </aside>
  );
}
