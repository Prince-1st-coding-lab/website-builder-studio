import { createClient } from "@supabase/supabase-js";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { getCookie, setCookie } from "@tanstack/react-start/server";

const COOKIE_NAME = "ipac_ai_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

function signSessionId(sessionId: string, secret: string) {
  return createHmac("sha256", secret).update(sessionId).digest("base64url");
}

function readOrCreateSessionHash(secret: string) {
  const existing = getCookie(COOKIE_NAME);
  let sessionId: string | null = null;

  if (existing) {
    const [candidate, signature, extra] = existing.split(".");
    if (candidate && signature && !extra && /^[0-9a-f-]{36}$/i.test(candidate)) {
      const expected = Buffer.from(signSessionId(candidate, secret));
      const received = Buffer.from(signature);
      if (expected.length === received.length && timingSafeEqual(expected, received)) {
        sessionId = candidate;
      }
    }
  }

  if (!sessionId) {
    sessionId = randomUUID();
    const token = sessionId + "." + signSessionId(sessionId, secret);
    setCookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env["NODE_ENV"] === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
  }

  return createHash("sha256").update(sessionId).digest("hex");
}

export async function persistAssistantTurn(input: {
  userText: string;
  assistantText: string;
}) {
  const url = process.env["SUPABASE_URL"];
  const secretKey = process.env["SUPABASE_SECRET_KEY"];
  const sessionSecret = process.env["IPAC_SESSION_SECRET"];
  if (!url || !secretKey || !sessionSecret) {
    throw new Error("IPAC assistant persistence is not configured.");
  }

  const sessionHash = readOrCreateSessionHash(sessionSecret);
  const supabase = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data: conversation, error: conversationError } = await supabase
    .from("ai_conversations")
    .upsert({ session_hash: sessionHash }, { onConflict: "session_hash" })
    .select("id")
    .single();

  if (conversationError || !conversation) {
    throw new Error("Could not save the assistant conversation.");
  }

  const { data: latest, error: sequenceError } = await supabase
    .from("ai_messages")
    .select("sequence")
    .eq("conversation_id", conversation.id)
    .order("sequence", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sequenceError) throw new Error("Could not read the assistant conversation.");

  const firstSequence = (latest?.sequence ?? 0) + 1;
  const { error: messagesError } = await supabase.from("ai_messages").insert([
    { conversation_id: conversation.id, sequence: firstSequence, role: "user", content: input.userText },
    { conversation_id: conversation.id, sequence: firstSequence + 1, role: "assistant", content: input.assistantText },
  ]);

  if (messagesError) throw new Error("Could not save the assistant messages.");

  const now = new Date().toISOString();
  const { error: updateError } = await supabase
    .from("ai_conversations")
    .update({ updated_at: now, last_activity_at: now })
    .eq("id", conversation.id);

  if (updateError) throw new Error("Could not update assistant activity.");
}
