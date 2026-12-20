import { MessageCircle, Send, Sparkles, X, ShoppingCart, LoaderCircle, RotateCcw, Bot } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { quickQuestions } from "@/lib/assistant";
import { whatsappUrl } from "@/lib/contact";
import { formatRWF } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

type Msg = { text: string; who: "bot" | "user" };
type ProductContext = { productName: string; price: number | null; availability: string; description: string; specs: [string, string][] };
type RecommendedProduct = {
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

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [showAiHint, setShowAiHint] = useState(true);
  const [launcherExpanded, setLauncherExpanded] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [productContext, setProductContext] = useState<ProductContext | null>(null);
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedQuestion, setFailedQuestion] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const { add } = useCart();

  useEffect(() => {
    const openAssistant = (event: Event) => {
      const detail = (event as CustomEvent<ProductContext>).detail;
      if (detail?.productName) {
        setProductContext(detail);
        setMsgs([{ who: "bot", text: `You're asking about ${detail.productName}. I can explain its specifications and help you decide if it fits your needs.` }]);
        setProducts([]);
        setError("");
        setText("Help me understand whether this product is right for me.");
      }
      setShowAiHint(false);
      setOpen(true);
    };
    window.addEventListener("ipac:open-assistant", openAssistant);
    return () => window.removeEventListener("ipac:open-assistant", openAssistant);
  }, []);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [msgs, products, loading]);
  useEffect(() => {
    let timer: number | undefined;
    const collapseAfterLoad = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setLauncherExpanded(false);
        setShowAiHint(false);
      }, 5000);
    };
    if (document.readyState === "complete") collapseAfterLoad();
    else window.addEventListener("load", collapseAfterLoad, { once: true });
    return () => {
      window.removeEventListener("load", collapseAfterLoad);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = async (question: string, retry = false) => {
    if (loading) return;
    const next = retry ? msgs : [...msgs, { text: question, who: "user" as const }];
    setMsgs(next);
    setLoading(true);
    setProducts([]);
    setError("");
    setFailedQuestion("");
    setText("");
    let streamedAnswer = "";
    setMsgs([...next, { text: "", who: "bot" }]);
    try {
      const response = await fetch("/api/assistant/stream", {
        method: "POST",
        headers: { "content-type": "application/json", "accept": "text/event-stream" },
        body: JSON.stringify({
          messages: next.slice(-10).map((message) => ({ role: message.who === "bot" ? "model" : "user", text: message.text })),
          productContext,
        }),
        signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok || !response.body) {
        const payload = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(payload.error || `Assistant request failed (${response.status}).`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      const consumeEvent = (event: string) => {
        const line = event.split(/\r?\n/).find((item) => item.startsWith("data: "));
        if (!line) return;
        const payload = JSON.parse(line.slice(6)) as { type: string; text?: string; message?: string; products?: RecommendedProduct[] };
        if (payload.type === "token" && payload.text) {
          streamedAnswer += payload.text;
          setMsgs([...next, { text: streamedAnswer, who: "bot" }]);
        } else if (payload.type === "done") {
          setProducts(payload.products ?? []);
          finished = true;
        } else if (payload.type === "error") {
          throw new Error(payload.message || "IPAC AI could not complete that request.");
        }
      };
      while (!finished) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        for (const event of events) {
          consumeEvent(event);
          if (finished) break;
        }
      }
      buffer += decoder.decode();
      if (!finished && buffer.trim()) consumeEvent(buffer);
      if (!streamedAnswer.trim()) throw new Error("IPAC AI returned an empty response. Please try again.");
      setFailedQuestion("");
    } catch (cause) {
      setMsgs(next);
      setFailedQuestion(question);
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const question = text.trim();
    if (question) void ask(question);
  };

  return (
    <>
      <div className={cn("fixed right-3 bottom-3 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6", open && "hidden")}>
        {!open && (
          <>
            <button type="button" onClick={() => { setShowAiHint(false); setLauncherExpanded(false); setOpen(true); }} aria-label="Open IPAC AI Assistant" aria-expanded={open} className={cn("group relative flex items-center gap-3 overflow-visible rounded-2xl border border-white/15 bg-[#102e50] text-left text-white shadow-[0_10px_35px_-12px_rgba(4,20,40,0.8)] ring-1 ring-white/10 transition-all duration-500 hover:-translate-y-1 hover:bg-[#173c65] hover:shadow-[0_14px_38px_-10px_rgba(4,20,40,0.85)]", launcherExpanded ? "px-3.5 py-3" : "size-[58px] justify-center p-2.5")}>
              {launcherExpanded && <><span className="pointer-events-none absolute -inset-2 rounded-[1.35rem] border border-amber-300/70 animate-ping [animation-duration:2.4s]" /><span className="pointer-events-none absolute -inset-1 rounded-[1.25rem] border border-sky-300/40 shadow-[0_0_22px_5px_rgba(96,165,250,0.24)]" /></>}
              <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ffb84d] to-[#f28a20] text-[#102e50] shadow-inner">
                <Bot className="size-6" />
                <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-[#102e50] bg-emerald-400" />
              </span>
              {launcherExpanded && <><span className="relative z-10 min-w-0">
                <span className="block text-sm font-bold tracking-wide">Ask IPAC AI</span>
                <span className="mt-0.5 block text-[11px] text-blue-100/80">{showAiHint ? "Find the right tech for you" : "Product advice · Instant help"}</span>
              </span>
              <Sparkles className="relative z-10 ml-1 size-4 shrink-0 text-amber-300 transition-transform group-hover:rotate-12 group-hover:scale-110" /></>}
            </button>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Chat with IPAC on WhatsApp" className="flex size-11 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-lg transition-transform hover:scale-105 sm:size-12"><MessageCircle className="size-6" /></a>
          </>
        )}
      </div>
      {open && (
        <div role="dialog" aria-label="IPAC AI Assistant" className="fixed inset-x-0 bottom-0 z-50 flex h-[min(620px,88dvh)] flex-col overflow-hidden rounded-t-2xl border bg-card shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[min(580px,calc(100dvh-8rem))] sm:w-[390px] sm:rounded-2xl">
          <div className="flex items-center gap-3 bg-navy px-4 py-3.5 text-primary-foreground">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary-foreground text-primary"><Sparkles className="size-4" /></div>
            <div className="min-w-0 flex-1"><div className="text-sm font-semibold">IPAC AI Assistant</div><div className="text-xs text-navy-foreground/80">{productContext ? `Discussing: ${productContext.productName}` : "Product advice · Customer support"}</div></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-md p-1.5 hover:bg-primary-foreground/10"><X className="size-5" /></button>
          </div>
          <div ref={box} className="flex flex-1 flex-col gap-3 overflow-y-auto bg-muted p-4">
            {msgs.length === 0 && (
              <>
                <Bubble who="bot">Hello! I'm IPAC AI. Tell me what you're looking for, what you'll use it for, or your budget. I can help you compare products from our catalogue.</Bubble>
                <div className="flex flex-wrap gap-2">{quickQuestions.map(([label, question]) => <button key={label} type="button" disabled={loading} onClick={() => void ask(question)} className="rounded-full border border-input bg-card px-3 py-1.5 text-xs font-medium text-primary hover:bg-accent disabled:opacity-50">{label}</button>)}</div>
              </>
            )}
            {msgs.map((message, index) => <Bubble key={index} who={message.who}>{message.text}</Bubble>)}
            {loading && <div className="flex items-center gap-2 self-start rounded-2xl bg-card px-3.5 py-2.5 text-xs text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Thinking…</div>}
            {!!products.length && <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1"><div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Product matches</div><span className="text-[11px] text-muted-foreground">{products.length} found</span></div>
              {products.slice(0, 4).map((product, index) => (
                <div key={product.slug} className={cn("flex gap-3 rounded-xl border bg-card p-2.5", index === 0 && "border-primary/40 ring-1 ring-primary/10")}>
                  {product.image ? <img src={product.image} alt="" loading="lazy" className="size-16 shrink-0 rounded-lg bg-muted object-cover" /> : <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted"><ShoppingCart className="size-5 text-muted-foreground" /></div>}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-1.5">{index === 0 ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">Best match</span> : <span className="text-[10px] font-medium text-muted-foreground">Alternative</span>}</div>
                    <div className="line-clamp-2 text-sm font-semibold">{product.name}</div>
                    <div className="mt-0.5 text-xs font-semibold text-foreground">{product.price === null ? "Price on request" : formatRWF(product.price)}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">{product.availability} · {product.category} / {product.subcategory}</div>
                    {product.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{product.description}</p>}
                    <div className="mt-1 flex flex-wrap gap-2">
                      {product.kind === "product" ? (
                        <>
                          <button type="button" onClick={() => add(product.slug)} className="text-xs font-semibold text-primary hover:underline">Add to cart</button>
                          <a href={`/products/${encodeURIComponent(product.slug)}`} className="text-xs font-semibold text-primary hover:underline">View details</a>
                          <a href={whatsappUrl(`Hello IPAC, please prepare a quotation for ${product.name}.`)} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-whatsapp hover:underline">Request quote</a>
                        </>
                      ) : (
                        <a href={whatsappUrl(`Hello IPAC, I would like a quotation for ${product.name}.`)} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-whatsapp hover:underline">Request quote</a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>}
            {!!error && <div role="alert" className="self-start rounded-xl border border-destructive/30 bg-card px-3 py-3 text-xs text-destructive"><p>{error}</p>{!!failedQuestion && <button type="button" disabled={loading} onClick={() => void ask(failedQuestion, true)} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-destructive/30 px-3 py-1.5 font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"><RotateCcw className="size-3.5" /> Try again</button>}</div>}
            <a href={whatsappUrl(productContext ? `Hello IPAC Technologies, I have a question about ${productContext.productName}.` : undefined)} target="_blank" rel="noopener noreferrer" className="mt-1 self-start text-xs font-semibold text-whatsapp hover:underline">Prefer a person? Continue on WhatsApp →</a>
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t bg-card p-3">
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Type your message…" autoComplete="off" aria-label="Message" disabled={loading} className="min-w-0 flex-1 rounded-full border border-input px-4 py-2.5 text-sm outline-hidden focus:border-primary disabled:opacity-60" />
            <button type="submit" aria-label="Send message" disabled={loading || !text.trim()} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"><Send className="size-4" /></button>
          </form>
        </div>
      )}
    </>
  );
}

function Bubble({ who, children }: { who: Msg["who"]; children: string }) {
  return (
    <div className={cn("max-w-[90%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed", who === "bot" ? "self-start bg-card text-foreground shadow-xs" : "self-end whitespace-pre-wrap bg-accent text-accent-foreground")}>
      {who === "bot" ? <FormattedMessage text={children} /> : children}
    </div>
  );
}

function FormattedMessage({ text }: { text: string }) {
  const inline = (value: string, key: string) => value.split(/(\\*\\*[^*]+\\*\\*|\\*[^*]+\\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={key + index} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={key + index}>{part.slice(1, -1)}</em>;
    return <span key={key + index}>{part}</span>;
  });
  const lines = text.split(/\\r?\\n/);
  const blocks: Array<{ type: "paragraph" | "list"; lines: string[] }> = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const isList = /^[-•*]\\s+/.test(line) || /^\\d+[.)]\\s+/.test(line);
    const last = blocks.at(-1);
    if (isList) {
      if (last?.type === "list") last.lines.push(line.replace(/^([-•*]\\s+|\\d+[.)]\\s+)/, ""));
      else blocks.push({ type: "list", lines: [line.replace(/^([-•*]\\s+|\\d+[.)]\\s+)/, "")] });
    } else if (last?.type === "paragraph") last.lines.push(line);
    else blocks.push({ type: "paragraph", lines: [line] });
  }
  return <div className="space-y-2.5">{blocks.map((block, index) => block.type === "list" ? (
    <ul key={index} className="list-disc space-y-1 pl-5">{block.lines.map((line, item) => <li key={item}>{inline(line, index + "-" + item)}</li>)}</ul>
  ) : (
    <p key={index}>{block.lines.map((line, item) => <span key={item}>{item > 0 && " "}{inline(line, index + "-" + item)}</span>)}</p>
  ))}</div>;
}
