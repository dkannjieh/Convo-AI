import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/app/EmptyState";
import { Brain } from "lucide-react";

export const Route = createFileRoute("/_layout/ai-brain")({
  head: () => ({
    meta: [
      { title: "AI Brain — ConvAI" },
      { name: "description", content: "Tune persona, tone, proactive hooks and product knowledge so the AI closes like your best salesperson." },
    ],
  }),
  component: AiBrainPage,
});

function AiBrainPage() {
  return (
    <EmptyState
      icon={Brain}
      eyebrow="Coming next"
      title="Train the AI brain"
      description="Persona modes, tone controls, product knowledge, and proactive conversion hooks will live here. Nothing wired yet — mock UI incoming."
      cta="Set persona"
    />
  );
}
