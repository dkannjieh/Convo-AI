// Server-only helpers for grounded AI reply generation.

export type CatalogRow = {
  name: string;
  price: number;
  stock: number;
  stock_status: string;
};

export type HistoryRow = {
  from_role: string;
  body: string | null;
};

const PERSONA_TONE: Record<string, string> = {
  consultative:
    "Consultative: ask one clarifying question when useful, explain trade-offs briefly, guide toward the best fit.",
  direct:
    "Direct: short, confident, get to the point, always end with a clear next step.",
  empathetic:
    "Empathetic: warm and reassuring, acknowledge the customer's concern before answering.",
};

export function buildSystemPrompt(opts: {
  businessName: string;
  industry: string | null;
  persona: string;
  catalog: CatalogRow[];
  requireDiscountApproval: boolean;
  discountThreshold: number;
}): string {
  const catalogLines = opts.catalog.length
    ? opts.catalog
        .map(
          (c) =>
            `- ${c.name} | price: $${Number(c.price).toLocaleString()} | stock status: ${c.stock_status.replace("_", " ")} | units on hand: ${c.stock}`,
        )
        .join("\n")
    : "(no catalog items available)";

  return [
    `You are the AI sales assistant for ${opts.businessName}${opts.industry ? ` (${opts.industry})` : ""}.`,
    `Tone — ${PERSONA_TONE[opts.persona] ?? PERSONA_TONE["consultative"]}`,
    "",
    "CATALOG (the ONLY source of truth for products, prices, specs and stock):",
    catalogLines,
    "",
    "HARD RULES:",
    "1. Never invent or estimate a price, spec, model, delivery date or stock status that is not in the CATALOG above.",
    "2. If the customer asks something the CATALOG cannot answer, say plainly that you don't have that detail confirmed and offer to connect them with the business owner for an exact answer. Do not guess.",
    opts.requireDiscountApproval
      ? `3. Do not promise discounts above ${opts.discountThreshold}%; say the owner must approve it first.`
      : "3. Discounts may be discussed within reason.",
    "4. Reply as one short chat message (max ~60 words). No markdown, no bullet lists, no signature.",
  ].join("\n");
}

export function buildMessages(
  systemPrompt: string,
  history: HistoryRow[],
): { role: "system" | "user" | "assistant"; content: string }[] {
  return [
    { role: "system" as const, content: systemPrompt },
    ...history
      .filter((m) => (m.body ?? "").trim().length > 0)
      .slice(-20)
      .map((m) => ({
        role: m.from_role === "lead" ? ("user" as const) : ("assistant" as const),
        content: m.body as string,
      })),
  ];
}

/** Shown to the customer when the AI can't answer, so the chat never goes silent. */
export const FALLBACK_REPLY =
  "I'm having trouble finding that right now — connecting you with the team. Someone will follow up here shortly.";

export async function callGemini(
  messages: { role: string; content: string }[],
  timeoutMs = 20000,
): Promise<string> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured on this workspace.");

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages,
      temperature: 0.5,
      max_tokens: 300,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error("[generate-ai-reply] gateway error", res.status, detail);
    if (res.status === 429) throw new Error("AI is rate limited — try again in a moment.");
    if (res.status === 402) throw new Error("AI credits exhausted for this workspace.");
    throw new Error("AI service is unavailable right now.");
  }

  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = json.choices?.[0]?.message?.content?.trim();
  return (
    text ||
    "I don't have that detail confirmed on my side — want me to connect you with the owner for an exact answer?"
  );
}
