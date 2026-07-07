import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/app/EmptyState";
import { CalendarClock } from "lucide-react";

export const Route = createFileRoute("/_layout/follow-ups")({
  head: () => ({
    meta: [
      { title: "Follow-Ups — ConvAI" },
      { name: "description", content: "Automated nudges for warm leads, cart abandoners and past customers — timed to close." },
    ],
  }),
  component: FollowUpsPage,
});

function FollowUpsPage() {
  return (
    <EmptyState
      icon={CalendarClock}
      eyebrow="Coming next"
      title="Follow-ups on autopilot"
      description="Scheduled nudges, cadence rules, and AI-drafted messages for every lead the moment they go cold. Placeholder for now."
      cta="Create sequence"
    />
  );
}
