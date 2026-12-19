import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { Check, MessageCircle, Minus, Plus, ShoppingCart, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CatalogShell } from "@/components/CatalogShell";
import { AvailabilityBadge } from "@/components/site/AvailabilityBadge";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductImage } from "@/components/site/ProductImage";
import { buildCatalogIndex, FALLBACK_IMAGE, formatRWF } from "@/lib/catalog";
import { catalogQueryOptions, useCatalog } from "@/lib/use-catalog";
import { useCart } from "@/lib/cart";
import { MAX_QTY } from "@/lib/cart-logic";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params, context }) => {
    const p = buildCatalogIndex(await context.queryClient.ensureQueryData(catalogQueryOptions)).findProduct(params.slug);
    if (!p) throw notFound();
    return { slug: p.slug, name: p.name, desc: p.desc };
  },
  head: ({ loaderData }) => {
    const p = loaderData;
    const title = p ? `${p.name} | IPAC Technologies` : "Product | IPAC Technologies";
    const description = p?.desc ?? "IT products and services in Rwanda.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, ...(p ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-2xl font-bold text-navy">Product not found</h1>
      <p className="mt-2 text-muted-foreground">This product may have been removed or the link is incorrect.</p>
      <Link to="/products" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Browse products</Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useLoaderData();
  const { allProducts, findProduct } = useCatalog();
  const p = findProduct(slug);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const navigate = useNavigate();
  if (!p) return null;
  const image = p.images[active] ?? p.images[0] ?? FALLBACK_IMAGE;
  const buyable = p.kind === "product" && p.price !== null;
  const related = allProducts.filter((x) => x.sub.slug === p.sub.slug && x.slug !== p.slug).slice(0, 4);
  const askAssistant = () => window.dispatchEvent(new CustomEvent("ipac:open-assistant", { detail: { productName: p.name, price: p.price, availability: p.availability, description: p.details, specs: p.specs } }));
  const addToCart = (go: boolean) => {
    add(p.slug, qty);
    if (go) navigate({ to: "/cart" });
    else toast.success(`${p.name} added to cart`, { action: { label: "View cart", onClick: () => navigate({ to: "/cart" }) } });
  };

  return (
    <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <Link key="c" to="/categories/$category" params={{ category: p.category.slug }}>{p.category.short}</Link>, <Link key="s" to="/categories/$category/$sub" params={{ category: p.category.slug, sub: p.sub.slug }}>{p.sub.name}</Link>, <span key="p" className="line-clamp-1">{p.name}</span>]}>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <ProductImage image={image} alt={p.name} eager className="rounded-xl border" />
          {p.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3" aria-label="Product images">
              {p.images.map((img, i) => (
                <button key={`${img}-${i}`} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === active}
                  className={cn("overflow-hidden rounded-lg border-2", i === active ? "border-primary" : "border-transparent opacity-75 hover:opacity-100")}>
                  <ProductImage image={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <AvailabilityBadge value={p.availability} kind={p.kind} />
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy">{p.name}</h1>
          <p className="mt-3 text-muted-foreground">{p.details}</p>
          <div className="mt-6 border-y py-5">
            {p.price !== null ? (
              <>
                <div className="text-2xl font-bold text-foreground">{formatRWF(p.price)}</div>
                <p className="mt-1 text-xs text-muted-foreground">Indicative price. Final price and stock are confirmed by our team.</p>
              </>
            ) : (
              <div className="text-lg font-semibold text-primary">{p.kind === "service" ? "Priced per job. Request a quote." : "Price on request"}</div>
            )}
          </div>
          {buyable ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-12 items-center rounded-lg border" aria-label="Quantity">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="flex h-full w-11 items-center justify-center text-navy disabled:opacity-40" disabled={qty <= 1}><Minus className="size-4" /></button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} aria-label="Increase quantity" className="flex h-full w-11 items-center justify-center text-navy"><Plus className="size-4" /></button>
              </div>
              <button type="button" onClick={() => addToCart(false)} className="inline-flex h-12 items-center sm:flex-1 justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><ShoppingCart className="size-4" />Add to cart</button>
              <button type="button" onClick={() => addToCart(true)} className="inline-flex h-12 items-center justify-center rounded-lg border border-navy px-5 text-sm font-semibold text-navy hover:bg-accent">Buy now</button>
            </div>
          ) : (
            <a href={whatsappUrl(`Hello IPAC Technologies, I would like a quote for: ${p.name}.`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:w-auto"><MessageCircle className="size-4" />Request a quote on WhatsApp</a>
          )}
          <button type="button" onClick={askAssistant} className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary/40 px-5 text-sm font-semibold text-primary hover:bg-primary/5 sm:w-auto"><MessageCircle className="size-4" />Ask IPAC AI about this product</button>
          <ul className="mt-6 space-y-2 text-sm text-foreground/80">
            <li className="flex items-center gap-2"><Truck className="size-4 text-primary" />Delivery in Kigali or pickup from our office</li>
            <li className="flex items-center gap-2"><Check className="size-4 text-primary" />Pay cash on delivery or at pickup</li>
          </ul>
          <h2 className="mt-8 text-lg font-bold text-navy">Specifications</h2>
          <dl className="mt-3 divide-y rounded-xl border text-sm">
            {p.specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3">
                <dt className="text-muted-foreground">{k}</dt><dd className="font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-bold text-navy">More in {p.sub.name}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
        </section>
      )}
    </CatalogShell>
  );
}
