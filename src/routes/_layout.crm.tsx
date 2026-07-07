import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/app/EmptyState";
import { Users } from "lucide-react";

export const Route = createFileRoute("/_layout/crm")({
  head: () => ({
    meta: [
      { title: "CRM — ConvAI" },
      { name: "description", content: "Every lead and customer captured automatically. Segmented, scored, and ready to convert." },
    ],
  }),
  component: CrmPage,
});

function CrmPage() {
  return (
    <EmptyState
      icon={Users}
      eyebrow="Coming next"
      title="Your CRM lives here"
      description="Leads, customers, budgets, timelines and lifetime value — all auto-captured from conversations. We'll wire up the full grid, filters and segments next."
      cta="Import contacts"
    />
  );
}
