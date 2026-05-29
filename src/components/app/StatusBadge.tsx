import type { LeadStatus, Channel } from "@/lib/mock-data";
import { MessageCircle, Instagram, Globe, Mail } from "lucide-react";

const map: Record<LeadStatus, { label: string; cls: string }> = {
  hot: { label: "Hot", cls: "bg-hot/10 text-hot ring-hot/20" },
  warm: { label: "Warm", cls: "bg-warm/15 text-warm ring-warm/25" },
  cold: { label: "Cold", cls: "bg-cold/15 text-cold ring-cold/25" },
  "tire-kicker": { label: "Tire-kicker", cls: "bg-muted text-muted-foreground ring-border" },
  customer: { label: "Customer", cls: "bg-won/15 text-won ring-won/25" },
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  const m = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${m.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {m.label}
    </span>
  );
}

const channelIcon = {
  whatsapp: MessageCircle,
  instagram: Instagram,
  website: Globe,
  email: Mail,
};

export function ChannelIcon({ channel, className = "h-3.5 w-3.5" }: { channel: Channel; className?: string }) {
  const Icon = channelIcon[channel];
  return <Icon className={className} />;
}
