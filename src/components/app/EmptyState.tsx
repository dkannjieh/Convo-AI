import { Sparkles, type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  eyebrow?: string;
  title: string;
  description: string;
  cta?: string;
}

export function EmptyState({ icon: Icon, eyebrow, title, description, cta }: EmptyStateProps) {
  return (
    <div className="p-6 lg:p-10 max-w-[1400px] mx-auto">
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 backdrop-blur-sm p-12 lg:p-16 flex flex-col items-center text-center min-h-[70vh] justify-center">
        <div className="relative">
          <div className="absolute inset-0 blur-2xl bg-gradient-to-br from-indigo-200 to-violet-200 opacity-70" />
          <div className="relative h-16 w-16 rounded-2xl bg-slate-900 text-white grid place-items-center shadow-lg">
            <Icon className="h-7 w-7" />
          </div>
        </div>

        {eyebrow && (
          <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <Sparkles className="h-3 w-3" /> {eyebrow}
          </div>
        )}
        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-2 max-w-md text-sm text-slate-500 leading-relaxed">{description}</p>

        {cta && (
          <button className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 transition">
            {cta}
          </button>
        )}
      </div>
    </div>
  );
}
