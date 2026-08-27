import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/widget/history")({
  server: {
    handlers: {
      OPTIONS: async () => {
        const { corsHeaders } = await import("@/lib/widget/widget.server");
        return new Response(null, { status: 204, headers: corsHeaders });
      },
      GET: async ({ request }) => {
        const { json, getWidgetHistory, getWidgetConfig } = await import("@/lib/widget/widget.server");
        const url = new URL(request.url);
        const key = url.searchParams.get("widget_key");
        const token = url.searchParams.get("visitor_token");
        const isUuid = (v: string) =>
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
        if (!key || !isUuid(key)) return json({ error: "Missing or invalid widget_key." }, 400);

        if (!token) {
          const config = await getWidgetConfig(key);
          if (!config) return json({ error: "Unknown widget key." }, 404);
          return json({ business_name: config.business_name, messages: [] });
        }

        const history = await getWidgetHistory(key, token);
        if (!history) return json({ error: "Unknown widget key." }, 404);
        return json(history);
      },
    },
  },
});
