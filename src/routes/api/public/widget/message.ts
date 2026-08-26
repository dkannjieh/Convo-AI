import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  widget_key: z.string().uuid(),
  visitor_token: z.string().min(8).max(64),
  message: z.string().min(1).max(2000),
  page_url: z.string().max(500).optional().nullable(),
});

export const Route = createFileRoute("/api/public/widget/message")({
  server: {
    handlers: {
      OPTIONS: async () => {
        const { corsHeaders } = await import("@/lib/widget/widget.server");
        return new Response(null, { status: 204, headers: corsHeaders });
      },
      POST: async ({ request }) => {
        const { json, handleVisitorMessage } = await import("@/lib/widget/widget.server");
        let parsed;
        try {
          parsed = Body.parse(await request.json());
        } catch {
          return json({ error: "Invalid request." }, 400);
        }

        const result = await handleVisitorMessage({
          widgetKey: parsed.widget_key,
          visitorToken: parsed.visitor_token,
          message: parsed.message,
          pageUrl: parsed.page_url ?? null,
        });

        if ("error" in result && result.error) {
          return json({ error: result.error }, result.status);
        }
        return json(result, 200);
      },
    },
  },
});
