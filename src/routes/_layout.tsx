import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Sidebar } from "@/components/app/Sidebar";
import { Search, Bell, ChevronDown, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_layout")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: LayoutShell,
});

async function handleSignOut() {
  await supabase.auth.signOut();
  window.location.href = "/auth";
}

function LayoutShell() {
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 lg:h-16 shrink-0 border-b border-slate-200/70 bg-white/60 backdrop-blur-xl flex items-center px-4 lg:px-6 gap-3 lg:gap-4">
          <button className="hidden sm:flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-slate-100 transition min-w-0">
            <div className="h-7 w-7 shrink-0 rounded-lg bg-slate-900 text-white grid place-items-center text-[11px] font-semibold">
              AC
            </div>
            <div className="text-left leading-tight min-w-0 hidden lg:block">
              <div className="text-sm font-semibold text-slate-900 truncate">Acme Furniture Co.</div>
              <div className="text-[11px] text-slate-500">Workspace</div>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
          </button>

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              placeholder="Search leads, customers, products…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-slate-100/80 border border-transparent focus:border-slate-300 focus:bg-white outline-none transition text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <button className="relative h-9 w-9 grid place-items-center rounded-xl hover:bg-slate-100 transition">
            <Bell className="h-4 w-4 text-slate-600" />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="relative h-9 w-9 grid place-items-center rounded-xl hover:bg-slate-100 transition"
          >
            <LogOut className="h-4 w-4 text-slate-600" />
          </button>
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white grid place-items-center text-xs font-semibold">
            JS
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
