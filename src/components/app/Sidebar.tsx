import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Inbox,
  Users,
  Brain,
  CalendarClock,
  Megaphone,
  Settings,
  Bot,
} from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/crm", label: "CRM", icon: Users },
  { to: "/ai-brain", label: "AI Brain", icon: Brain },
  { to: "/follow-ups", label: "Follow-Ups", icon: CalendarClock },
  { to: "/campaigns", label: "Campaigns", icon: Megaphone },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const { location } = useRouterState();
  return (
    <aside className="hidden md:flex w-56 xl:w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="px-5 py-5 flex items-center gap-2.5">
        <div className="h-9 w-9 rounded-xl bg-slate-900 text-white grid place-items-center shadow-sm">
          <Bot className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="font-semibold tracking-tight text-slate-900">ConvAI</div>
          <div className="text-[11px] text-slate-500">Revenue Engine</div>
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
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto p-3">
        <div className="rounded-2xl p-4 bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            AI Online
          </div>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            Handling 4 active chats. Auto-replies within 2s.
          </p>
        </div>
      </div>
    </aside>
  );
}
