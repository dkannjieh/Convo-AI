import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Sidebar } from "@/components/app/Sidebar";
import { Search, Bell, Plus } from "lucide-react";

export const Route = createFileRoute("/_layout")({
  component: LayoutShell,
});

function LayoutShell() {
  return (
    <div className="flex h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 border-b border-border bg-card/50 backdrop-blur-xl flex items-center px-6 gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Search leads, customers, products…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-secondary/70 border border-transparent focus:border-ring focus:bg-card outline-none transition"
            />
          </div>
          <button className="relative h-9 w-9 grid place-items-center rounded-xl hover:bg-accent transition">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-hot" />
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-foreground text-background px-3.5 py-2 text-sm font-medium hover:opacity-90 transition">
            <Plus className="h-4 w-4" /> New campaign
          </button>
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-ai to-won text-background grid place-items-center text-xs font-semibold">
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
