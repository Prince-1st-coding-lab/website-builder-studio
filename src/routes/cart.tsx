import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { CatalogShell } from "@/components/CatalogShell";
import { OrderSummary } from "@/components/site/OrderSummary";
import { ProductImage } from "@/components/site/ProductImage";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart";
import { MAX_QTY } from "@/lib/cart-logic";
import { FALLBACK_IMAGE, formatRWF } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Cart | IPAC Technologies" }, { name: "description", content: "Review the products in your IPAC Technologies cart." }, { name: "robots", content: "noindex" }] }),
  component: CartPage,
});

function CartPage() {
  const { lines, ready, update, remove, count } = useCart();
  const { findProduct } = useCatalog();
  return (
    <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <span key="c">Cart</span>]}>
      <h1 className="text-3xl font-bold tracking-tight text-navy">Your cart</h1>
      {!ready ? (
        <div className="mt-8 space-y-3"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
      ) : lines.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed px-6 py-16 text-center">
          <ShoppingCart className="size-10 text-primary/50" />
          <h2 className="mt-4 text-lg font-semibold text-navy">Your cart is empty</h2>
          <p className="mt-1 text-muted-foreground">Browse our products and add what you need.</p>
          <Link to="/products" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Browse products <ArrowRight className="size-4" /></Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div>
            <p className="mb-3 text-sm text-muted-foreground">{count} {count === 1 ? "item" : "items"}</p>
            <ul className="divide-y rounded-xl border bg-card">
              {lines.map((l) => {
                const p = findProduct(l.slug);
                if (!p) return null;
                return (
                  <li key={l.slug} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[6rem_minmax(0,1fr)_auto]">
                    <Link to="/products/$slug" params={{ slug: p.slug }}><ProductImage image={p.images[0] ?? FALLBACK_IMAGE} alt={p.name} className="rounded-lg" /></Link>
                    <div className="min-w-0">
                      <Link to="/products/$slug" params={{ slug: p.slug }} className="font-semibold text-navy hover:text-primary">{p.name}</Link>
                      <p className="mt-0.5 text-sm text-muted-foreground">{p.price !== null ? `${formatRWF(p.price)} each` : "Price on request"}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex h-9 items-center rounded-lg border">
                          <button type="button" onClick={() => update(l.slug, l.qty - 1)} aria-label={`Decrease quantity of ${p.name}`} className="flex h-full w-9 items-center justify-center"><Minus className="size-3.5" /></button>
                          <span className="w-8 text-center text-sm font-semibold">{l.qty}</span>
                          <button type="button" onClick={() => update(l.slug, l.qty + 1)} disabled={l.qty >= MAX_QTY} aria-label={`Increase quantity of ${p.name}`} className="flex h-full w-9 items-center justify-center disabled:opacity-40"><Plus className="size-3.5" /></button>
                        </div>
                        <button type="button" onClick={() => remove(l.slug)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive"><Trash2 className="size-4" />Remove</button>
                      </div>
                    </div>
                    <div className="col-start-2 text-left font-bold sm:col-start-auto sm:text-right">{p.price !== null ? formatRWF(p.price * l.qty) : "—"}</div>
                  </li>
                );
              })}
            </ul>
            <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">← Continue shopping</Link>
          </div>
          <div className="space-y-4">
            <OrderSummary />
            <Link to="/checkout" className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90">Proceed to checkout <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      )}
    </CatalogShell>
  );
}
