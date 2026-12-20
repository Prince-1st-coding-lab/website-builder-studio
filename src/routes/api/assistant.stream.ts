import { createFileRoute } from "@tanstack/react-router";
import { askIpacAssistant, type AssistantHistoryMessage, type AssistantProductContext } from "@/lib/assistant.server";
import { persistAssistantTurn } from "@/lib/assistant.persistence.server";

type StreamInput = { messages: AssistantHistoryMessage[]; productContext?: AssistantProductContext | null };

function validate(value: unknown): StreamInput {
  if (!value || typeof value !== "object") throw new Error("Invalid assistant request.");
  const body = value as Record<string, unknown>;
  if (!Array.isArray(body["messages"]) || body["messages"].length === 0 || body["messages"].length > 12) throw new Error("Please send a shorter conversation.");
  const messages = body["messages"].map((item): AssistantHistoryMessage => {
    if (!item || typeof item !== "object") throw new Error("Invalid message.");
    const row = item as Record<string, unknown>;
    if ((row["role"] !== "user" && row["role"] !== "model") || typeof row["text"] !== "string") throw new Error("Invalid message.");
    const text = row["text"].trim();
    if (!text || text.length > 1200) throw new Error("Messages must be between 1 and 1,200 characters.");
    return { role: row["role"], text };
  });
  if (messages.reduce((sum, item) => sum + item.text.length, 0) > 8000) throw new Error("Please shorten the conversation and try again.");
  const productContext = body["productContext"] && typeof body["productContext"] === "object" ? body["productContext"] as AssistantProductContext : null;
  return { messages, productContext };
}

export const Route = createFileRoute("/api/assistant/stream" as never)({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let input: StreamInput;
        try { input = validate(await request.json()); }
        catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: 400 }); }
        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            const startedAt = Date.now();
            const send = (payload: unknown) => controller.enqueue(encoder.encode("data: " + JSON.stringify(payload) + "\n\n"));
            const heartbeat = setInterval(() => {
              try { controller.enqueue(encoder.encode(": keep-alive\n\n")); }
              catch { clearInterval(heartbeat); }
            }, 10_000);
            void (async () => {
              try {
                send({ type: "status", message: "Preparing your answer…" });
                const result = await askIpacAssistant(input, (chunk) => send({ type: "token", text: chunk }));
                const latestUser = [...input.messages].reverse().find((message) => message.role === "user");
                if (latestUser) {
                  const persistenceStartedAt = Date.now();
                  try {
                    await persistAssistantTurn({ userText: latestUser.text, assistantText: result.answer });
                    console.info("[ipac-ai] persistence completed", { durationMs: Date.now() - persistenceStartedAt });
                  } catch (error) {
                    console.error("[ipac-ai] conversation persistence failed:", { durationMs: Date.now() - persistenceStartedAt, message: error instanceof Error ? error.message : "unknown error" });
                  }
                }
                console.info("[ipac-ai] request completed", { totalDurationMs: Date.now() - startedAt });
                send({ type: "done", products: result.products });
              } catch (error) {
                console.error("[ipac-ai] request failed", { totalDurationMs: Date.now() - startedAt, message: error instanceof Error ? error.message : "unknown error" });
                send({ type: "error", message: error instanceof Error ? error.message : "IPAC AI could not complete that request." });
              } finally {
                clearInterval(heartbeat);
                controller.close();
              }
            })();
          },
        });
        return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", "Connection": "keep-alive", "X-Accel-Buffering": "no" } });
      },
    },
  },
});
