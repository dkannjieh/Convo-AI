import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/app/EmptyState";
import { Settings as SettingsIcon } from "lucide-react";

export const Route = createFileRoute("/_layout/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ConvAI" },
      { name: "description", content: "Workspace, channel connections, billing and team access." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <EmptyState
      icon={SettingsIcon}
      eyebrow="Coming next"
      title="Workspace settings"
      description="Team, channels (WhatsApp, Instagram, email), branding, billing and integrations will land here. Wiring comes later."
      cta="Invite teammate"
    />
  );
}
