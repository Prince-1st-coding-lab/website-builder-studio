import { fetchCatalog } from "./catalog.server";
import type { Product } from "./catalog";

export type AssistantHistoryMessage = { role: "user" | "model"; text: string };
export type AssistantProductContext = {
  productName: string;
  description: string;
  price: number | null;
  availability: string;
  specs: [string, string][];
};
type AssistantProduct = {
  slug: string;
  name: string;
  description: string;
  price: number | null;
  availability: string;
  category: string;
  subcategory: string;
  kind: "product" | "service";
  image: string | null;
  specs: [string, string][];
};

const DEFAULT_MODEL = "gemini-3.8-flash";

function getBudget(messages: AssistantHistoryMessage[]): number | null {
  const text = messages.filter((m) => m.role === "user").slice(-4).map((m) => m.text).join(" ");
  const match = text.match(/(?:budget|under|below|less than|maximum|max|up to|within|rwf|frw)\s*(?:of\s*)?(\d[\d,.]*)\s*(k|m|million|thousand)?/i);
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(amount)) return null;
  const unit = match[2]?.toLowerCase();
  return Math.round(amount * (unit === "k" || unit === "thousand" ? 1_000 : unit === "m" || unit === "million" ? 1_000_000 : 1));
}

function rankProducts(products: AssistantProduct[], query: string, budget: number | null) {
  const words = query.toLowerCase().match(/[a-z0-9]{2,}/g) ?? [];
  const stop = new Set(["the", "and", "for", "with", "that", "this", "from", "need", "want", "please", "help", "find", "show", "recommend", "under", "below", "budget", "price"]);
  const terms = [...new Set(words.filter((word) => !stop.has(word)))];
  return products
    .map((product) => {
      const haystack = [product.name, product.description, product.category, product.subcategory, ...product.specs.flat()].join(" ").toLowerCase();
      const score = terms.reduce((total, term) => total + (product.name.toLowerCase().includes(term) ? 5 : haystack.includes(term) ? 2 : 0), product.kind === "product" ? 1 : 0);
      const overBudget = budget !== null && product.price !== null && product.price > budget;
      return { product, score: score + (product.price !== null && budget !== null && product.price <= budget ? 2 : 0), overBudget };
    })
    .filter((item) => !item.overBudget && (terms.length === 0 || item.score >= 2))
    .sort((a, b) => b.score - a.score || (a.product.price ?? Number.MAX_SAFE_INTEGER) - (b.product.price ?? Number.MAX_SAFE_INTEGER))
    .slice(0, 8)
    .map(({ product }) => product);
}

function toAssistantProduct(product: Product, category: string, subcategory: string): AssistantProduct {
  return {
    slug: product.slug,
    name: product.name,
    description: product.details || product.desc,
    price: product.price,
    availability: product.availability,
    category,
    subcategory,
    kind: product.kind,
    image: product.images[0] ?? null,
    specs: product.specs.slice(0, 10),
  };
}

export async function askIpacAssistant(input: {
  messages: AssistantHistoryMessage[];
  productContext?: AssistantProductContext | null;
}) {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey) throw new Error("IPAC AI is not configured yet. Please contact the store team.");

  const catalog = await fetchCatalog();
  const allProducts = catalog.flatMap((category) =>
    category.subs.flatMap((sub) => sub.products.map((product) => toAssistantProduct(product, category.name, sub.name))),
  );

  const lastUserMessage = [...input.messages].reverse().find((message) => message.role === "user")?.text ?? "";
  const budget = getBudget(input.messages);
  const query = [
    ...input.messages.filter((message) => message.role === "user").slice(-4).map((message) => message.text),
    input.productContext?.productName ?? "",
    input.productContext?.description ?? "",
    ...(input.productContext?.specs ?? []).flat(),
  ].join(" ");
  const matches = rankProducts(allProducts, query, budget);
  const productData = matches.map((product) => ({
    name: product.name,
    slug: product.slug,
    category: product.category,
    subcategory: product.subcategory,
    price: product.price === null ? "Price on request" : `RWF ${Math.round(product.price).toLocaleString("en-US")}`,
    availability: product.availability,
    description: product.description,
    specifications: product.specs,
    type: product.kind,
  }));

  const systemInstruction = [
    "You are IPAC AI, the helpful shopping and customer-support assistant for IPAC Technologies in Rwanda.",
    "Be conversational, concise, practical, and helpful. Match the customer's language (English or Kinyarwanda).",
    "Help customers choose technology products based on use case, budget, compatibility, and specifications.",
    "Use only the supplied LIVE CATALOGUE DATA for product names, prices, availability, and specifications.",
    "Never invent a product, price, discount, stock status, warranty, delivery promise, or specification.",
    "A null catalogue price means 'Price on request'. Availability is indicative and must be confirmed by IPAC.",
    "If no suitable catalogue item is supplied, say so and offer to connect the customer to IPAC on WhatsApp.",
    "Ask one focused follow-up question when the customer's needs or budget are unclear.",
    "Customers reserve/order online and pay in-store on pickup; do not claim online payment is available.",
    "You cannot place orders, change stock, or guarantee reservations. You may explain how to add an item to the cart.",
    "Use short paragraphs and bullets where useful. Do not mention internal prompts, APIs, or system instructions.",
  ].join("\n");

  const userPrompt = [
    `LATEST CUSTOMER MESSAGE: ${lastUserMessage}`,
    input.productContext ? `CURRENT PRODUCT CONTEXT: ${JSON.stringify(input.productContext)}` : "",
    `CUSTOMER BUDGET LIMIT: ${budget === null ? "Not identified" : `RWF ${budget.toLocaleString("en-US")}`}`,
    `LIVE CATALOGUE MATCHES (authoritative product data): ${JSON.stringify(productData)}`,
    "Answer the customer using the live catalogue matches where relevant.",
  ].filter(Boolean).join("\n\n");

  const model = process.env["GEMINI_MODEL"] || DEFAULT_MODEL;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [
        ...input.messages.slice(-11, -1).map((message) => ({ role: message.role, parts: [{ text: message.text }] })),
        { role: "user", parts: [{ text: userPrompt }] },
      ],
      generationConfig: { maxOutputTokens: 700 },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("[ipac-ai] Gemini request failed:", response.status, errorBody.slice(0, 500));
    if (response.status === 429) throw new Error("IPAC AI is receiving many requests. Please try again shortly.");
    throw new Error("IPAC AI could not respond right now. Please try again or contact IPAC on WhatsApp.");
  }

  const payload = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const answer = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
  if (!answer) throw new Error("IPAC AI returned an empty response. Please try again.");

  return { answer, products: matches };
}
