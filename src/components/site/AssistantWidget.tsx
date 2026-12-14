import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { assistantReply, quickQuestions } from "@/lib/assistant";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

type Msg = { text: string; who: "bot" | "user" };

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openAssistant = () => setOpen(true);
    window.addEventListener("ipac:open-assistant", openAssistant);
    return () => window.removeEventListener("ipac:open-assistant", openAssistant);
  }, []);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = (q: string) => {
    setMsgs((m) => [...m, { text: q, who: "user" }]);
    window.setTimeout(() => setMsgs((m) => [...m, { text: assistantReply(q), who: "bot" }]), 450);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    setText("");
    ask(q);
  };

  return (
    <>
      <div className={cn("fixed right-3 bottom-3 z-50 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6", open && "max-sm:hidden")}>
        {!open && (
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Chat with IPAC on WhatsApp" className="flex size-11 items-center justify-center rounded-full bg-whatsapp sm:size-12 text-primary-foreground shadow-lg transition-transform hover:scale-105">
            <MessageCircle className="size-6" />
          </a>
        )}
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close IPAC AI Assistant" : "Open IPAC AI Assistant"} aria-expanded={open} className="flex size-12 items-center justify-center rounded-full bg-primary sm:size-14 text-primary-foreground shadow-lg transition-transform hover:scale-105">
          {open ? <X className="size-6" /> : <Sparkles className="size-6" />}
        </button>
      </div>

      {open && (
        <div role="dialog" aria-label="IPAC AI Assistant" className="fixed inset-x-0 bottom-0 z-50 flex h-[min(560px,85dvh)] flex-col overflow-hidden rounded-t-2xl border bg-card shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[min(520px,calc(100dvh-8rem))] sm:w-[370px] sm:rounded-2xl">
          <div className="flex items-center gap-3 bg-navy px-4 py-3.5 text-primary-foreground">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary-foreground text-primary"><Sparkles className="size-4" /></div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">IPAC AI Assistant</div>
              <div className="text-xs text-navy-foreground/80">Virtual customer support</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-md p-1.5 hover:bg-primary-foreground/10"><X className="size-5" /></button>
          </div>
          <div ref={box} className="flex flex-1 flex-col gap-3 overflow-y-auto bg-muted p-4">
            <Bubble who="bot">Hello! Welcome to IPAC Technologies. I'm your virtual assistant. How can I help you today?</Bubble>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map(([l, q]) => (
                <button key={l} type="button" onClick={() => ask(q)} className="rounded-full border border-input bg-card px-3 py-1.5 text-xs font-medium text-primary hover:bg-accent">{l}</button>
              ))}
            </div>
            {msgs.map((m, i) => <Bubble key={i} who={m.who}>{m.text}</Bubble>)}
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="mt-1 self-start text-xs font-semibold text-whatsapp hover:underline">Prefer a person? Continue on WhatsApp →</a>
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t bg-card p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message..." autoComplete="off" aria-label="Message" className="min-w-0 flex-1 rounded-full border border-input px-4 py-2.5 text-sm outline-hidden focus:border-primary" />
            <button type="submit" aria-label="Send message" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Send className="size-4" /></button>
          </form>
        </div>
      )}
    </>
  );
}

function Bubble({ who, children }: { who: Msg["who"]; children: string }) {
  return (
    <div className={cn("max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed", who === "bot" ? "self-start bg-card text-foreground shadow-xs" : "self-end bg-accent text-accent-foreground")}>{children}</div>
  );
}
