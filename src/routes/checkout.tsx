import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Banknote, CheckCircle2, MessageCircle, Store, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CatalogShell } from "@/components/CatalogShell";
import { OrderSummary } from "@/components/site/OrderSummary";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart";
import { formatRWF } from "@/lib/catalog";
import { placeOrder } from "@/lib/orders.functions";
import { useCatalog } from "@/lib/use-catalog";
import { checkoutSchema, type CheckoutForm } from "@/lib/checkout";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout | IPAC Technologies" }, { name: "description", content: "Complete your IPAC Technologies order." }, { name: "robots", content: "noindex" }] }),
  component: CheckoutPage,
});

type Errors = Partial<Record<keyof CheckoutForm, string>>;
const empty: CheckoutForm = { name: "", phone: "", method: "delivery", address: "", notes: "" };

function CheckoutPage() {
  const { lines, ready, subtotal, clear } = useCart();
  const [form, setForm] = useState<CheckoutForm>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<{ orderNumber: string; msg: string } | null>(null);
  const { findProduct } = useCatalog();
  const place = useMutation({ mutationFn: useServerFn(placeOrder) });

  const set = <K extends keyof CheckoutForm>(k: K, v: CheckoutForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = checkoutSchema.safeParse(form);
    if (!r.success) {
      const errs: Errors = {};
      for (const i of r.error.issues) {
        const k = i.path[0] as keyof CheckoutForm;
        errs[k] ??= i.message;
      }
      setErrors(errs);
      document.getElementById(`f-${Object.keys(errs)[0] ?? "name"}`)?.focus();
      return;
    }
    const d = r.data;
    const items = lines.map((l) => { const p = findProduct(l.slug); return p ? `- ${p.name} × ${l.qty}${p.price !== null ? ` (${formatRWF(p.price * l.qty)})` : ""}` : ""; }).filter(Boolean).join("\n");
    place.mutate(
      { data: { customer: d, items: lines.map((l) => ({ slug: l.slug, qty: l.qty })) } },
      {
        onSuccess: (res) => {
          if (!res.ok) {
            toast.error(res.error);
            return;
          }
          const msg = `Hello IPAC Technologies, I placed order ${res.orderNumber} on your website.\n\n${items}\n\nSubtotal: ${formatRWF(res.total)}\nName: ${d.name}\nPhone: ${d.phone}\n${d.method === "delivery" ? `Delivery to: ${d.address}` : "Pickup from your office"}\nPayment: Cash${d.notes ? `\nNotes: ${d.notes}` : ""}`;
          setDone({ orderNumber: res.orderNumber, msg });
          clear();
        },
        onError: () => toast.error("We could not save your order. Please try again or contact us on WhatsApp."),
      },
    );
  };

  if (done) {
    return (
      <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <span key="c">Checkout</span>]}>
        <div className="mx-auto max-w-lg rounded-xl border bg-card p-8 text-center">
          <CheckCircle2 className="mx-auto size-12 text-success" />
          <h1 className="mt-4 text-2xl font-bold text-navy">Order received</h1>
          <p className="mt-3 text-sm text-muted-foreground">Your order number</p>
          <p className="text-xl font-bold tracking-wide text-navy">{done.orderNumber}</p>
          <p className="mt-2 text-muted-foreground">Thank you. Our team will call you to confirm price, stock and timing. You pay in cash on delivery or at pickup. You can also send the order to us on WhatsApp for a faster reply.</p>
          <a href={whatsappUrl(done.msg)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-whatsapp text-sm font-semibold text-primary-foreground hover:opacity-90"><MessageCircle className="size-4" />Send order on WhatsApp</a>
          <Link to="/products" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Continue shopping</Link>
        </div>
      </CatalogShell>
    );
  }

  return (
    <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <Link key="c" to="/cart">Cart</Link>, <span key="k">Checkout</span>]}>
      <h1 className="text-3xl font-bold tracking-tight text-navy">Checkout</h1>
      {!ready ? (
        <Skeleton className="mt-8 h-96" />
      ) : lines.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-navy">Your cart is empty</h2>
          <Link to="/products" className="mt-4 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Browse products</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="space-y-8">
            <Fieldset title="1. Your details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="name" label="Full name" error={errors.name}><input id="f-name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls(errors.name)} /></Field>
                <Field id="phone" label="Phone number" error={errors.phone}><input id="f-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="078 123 4567" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls(errors.phone)} /></Field>
              </div>
            </Fieldset>
            <Fieldset title="2. Delivery or pickup">
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
                <Choice checked={form.method === "delivery"} onSelect={() => set("method", "delivery")} icon={<Truck className="size-5" />} title="Delivery" text="We deliver in Kigali. Fee confirmed by our team." />
                <Choice checked={form.method === "pickup"} onSelect={() => set("method", "pickup")} icon={<Store className="size-5" />} title="Pickup" text="Collect from the IPAC office in Kigali. Free." />
              </div>
              {form.method === "delivery" && (
                <Field id="address" label="Delivery address" error={errors.address} className="mt-4">
                  <textarea id="f-address" rows={3} autoComplete="street-address" placeholder="District, sector, street and landmark" value={form.address} onChange={(e) => set("address", e.target.value)} className={inputCls(errors.address)} />
                </Field>
              )}
            </Fieldset>
            <Fieldset title="3. Payment">
              <div className="flex items-start gap-3 rounded-xl border-2 border-primary bg-card p-4">
                <Banknote className="mt-0.5 size-5 text-primary" />
                <div><div className="font-semibold text-navy">Cash</div><p className="text-sm text-muted-foreground">Pay in cash {form.method === "delivery" ? "on delivery" : "at pickup"}. Online payments will come later.</p></div>
              </div>
              <Field id="notes" label="Order notes (optional)" error={errors.notes} className="mt-4">
                <textarea id="f-notes" rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={inputCls(errors.notes)} />
              </Field>
            </Fieldset>
          </div>
          <div className="space-y-4 lg:sticky lg:top-28">
            <OrderSummary showItems delivery={form.method} />
            <button type="submit" disabled={place.isPending} className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">{place.isPending ? "Placing order…" : "Place order"}</button>
          </div>
        </form>
      )}
    </CatalogShell>
  );
}

const inputCls = (err?: string) => cn("w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/20", err ? "border-destructive" : "border-input");

function Fieldset({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset><legend className="mb-4 text-lg font-bold text-navy">{title}</legend>{children}</fieldset>;
}

function Field({ id, label, error, className, children }: { id: string; label: string; error?: string | undefined; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={`f-${id}`} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}

function Choice({ checked, onSelect, icon, title, text }: { checked: boolean; onSelect: () => void; icon: React.ReactNode; title: string; text: string }) {
  return (
    <button type="button" role="radio" aria-checked={checked} onClick={onSelect} className={cn("flex items-start gap-3 rounded-xl border-2 bg-card p-4 text-left transition-colors", checked ? "border-primary" : "border-border hover:border-primary/50")}>
      <span className={checked ? "text-primary" : "text-muted-foreground"}>{icon}</span>
      <span><span className="block font-semibold text-navy">{title}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
    </button>
  );
}
