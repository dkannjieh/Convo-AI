import { createFileRoute } from "@tanstack/react-router";

/**
 * Serves the embed loader script for any business owner's website:
 *   <script src="https://<host>/api/public/widget/embed?key=<widget_key>" async></script>
 * It injects a floating iframe pointing at /widget, so the widget is fully
 * isolated from the host site's CSS.
 */
export const Route = createFileRoute("/api/public/widget/embed")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const key = url.searchParams.get("key") ?? "";
        const accent = url.searchParams.get("accent") ?? "#2563eb";
        const origin = url.origin;

        const script = `(function(){
  var KEY = ${JSON.stringify(key)};
  var SRC = ${JSON.stringify(origin)} + "/widget?key=" + encodeURIComponent(KEY) + "&accent=" + encodeURIComponent(${JSON.stringify(accent)});
  if (!KEY || document.getElementById("convai-widget-frame")) return;
  var frame = document.createElement("iframe");
  frame.id = "convai-widget-frame";
  frame.src = SRC;
  frame.title = "Chat with us";
  frame.allow = "clipboard-write";
  frame.setAttribute("frameborder", "0");
  frame.style.cssText = "position:fixed;bottom:20px;right:20px;width:88px;height:88px;border:0;z-index:2147483000;background:transparent;color-scheme:normal;transition:width .18s ease,height .18s ease;";
  document.body.appendChild(frame);
  window.addEventListener("message", function (event) {
    var d = event.data;
    if (!d || d.source !== "convai-widget") return;
    if (d.type === "open") {
      frame.style.width = "min(420px, 100vw)";
      frame.style.height = "min(600px, 100vh)";
    } else {
      frame.style.width = "88px";
      frame.style.height = "88px";
    }
  });
})();`;

        return new Response(script, {
          headers: {
            "content-type": "application/javascript; charset=utf-8",
            "cache-control": "public, max-age=300",
            "Access-Control-Allow-Origin": "*",
          },
        });
      },
    },
  },
});
