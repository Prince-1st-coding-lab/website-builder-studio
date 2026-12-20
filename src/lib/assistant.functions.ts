import { createServerFn } from "@tanstack/react-start";
import { askIpacAssistant, type AssistantHistoryMessage, type AssistantProductContext } from "./assistant.server";
import { persistAssistantTurn } from "./assistant.persistence.server";

type Input = {
  messages: AssistantHistoryMessage[];
  productContext?: AssistantProductContext | null;
};

function validateInput(input: unknown): Input {
  if (!input || typeof input !== "object") throw new Error("Invalid assistant request");
  const value = input as Record<string, unknown>;
  if (!Array.isArray(value["messages"]) || value["messages"].length === 0 || value["messages"].length > 12) {
    throw new Error("Please send a shorter conversation.");
  }

  const messages = value["messages"].map((item): AssistantHistoryMessage => {
    if (!item || typeof item !== "object") throw new Error("Invalid message");
    const message = item as Record<string, unknown>;
    if ((message["role"] !== "user" && message["role"] !== "model") || typeof message["text"] !== "string") {
      throw new Error("Invalid message");
    }
    const text = message["text"].trim();
    if (!text || text.length > 1200) throw new Error("Messages must be between 1 and 1,200 characters.");
    return { role: message["role"], text };
  });

  let productContext: AssistantProductContext | null = null;
  const rawContext = value["productContext"];
  if (rawContext && typeof rawContext === "object") {
    const context = rawContext as Record<string, unknown>;
    productContext = {
      productName: typeof context["productName"] === "string" ? context["productName"].slice(0, 160) : "",
      description: typeof context["description"] === "string" ? context["description"].slice(0, 500) : "",
      price: typeof context["price"] === "number" && Number.isFinite(context["price"]) ? context["price"] : null,
      availability: typeof context["availability"] === "string" ? context["availability"].slice(0, 80) : "",
      specs: Array.isArray(context["specs"])
        ? context["specs"].slice(0, 10).filter((pair): pair is [string, string] =>
            Array.isArray(pair) && typeof pair[0] === "string" && typeof pair[1] === "string"
          ).map(([key, item]) => [key.slice(0, 80), item.slice(0, 160)] as [string, string])
        : [],
    };
  }

  const totalCharacters = messages.reduce((total, message) => total + message.text.length, 0);
  if (totalCharacters > 8_000) throw new Error("Please shorten the conversation and try again.");

  return { messages, productContext };
}

export const sendAssistantMessage = createServerFn({ method: "POST" })
  .validator(validateInput)
  .handler(async ({ data }) => {
    const result = await askIpacAssistant(data);
    const latestUserMessage = [...data.messages].reverse().find((message) => message.role === "user");
    if (latestUserMessage) {
      try {
        await persistAssistantTurn({ userText: latestUserMessage.text, assistantText: result.answer });
      } catch (error) {
        // Conversation storage is best-effort: a database issue must not break customer support.
        console.error("[ipac-ai] conversation persistence failed:", error instanceof Error ? error.message : "unknown error");
      }
    }
    return result;
  });
