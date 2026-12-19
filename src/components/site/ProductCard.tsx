import { Link, useNavigate } from "@tanstack/react-router";
import { MessageCircle, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { FALLBACK_IMAGE, formatRWF, type Product } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";
import { AvailabilityBadge } from "./AvailabilityBadge";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0] ?? FALLBACK_IMAGE;
  const buyable = product.kind === "product" && product.price !== null;
  const { add } = useCart();
  const navigate = useNavigate();
  const askAssistant = () => {
    window.dispatchEvent(new CustomEvent("ipac:open-assistant", { detail: { productName: product.name, price: product.price, availability: product.availability, description: product.desc, specs: product.specs } }));
  };
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-[0_12px_32px_-12px] hover:shadow-navy/25">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="focus-visible:ring-2 focus-visible:ring-ring">
        <ProductImage image={image} alt={product.name} className="transition-transform duration-300 group-hover:[&_img]:scale-[1.03] [&_img]:transition-transform [&_img]:duration-300" />
        <div className="p-4 pb-2">
          <AvailabilityBadge value={product.availability} kind={product.kind} />
          <h3 className="mt-2 text-[15px] leading-snug font-semibold text-navy">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.desc}</p>
          <div className="pt-3 text-sm font-bold text-foreground">
            {product.price !== null ? formatRWF(product.price) : <span className="text-primary">{product.kind === "service" ? "Request a quote" : "Price on request"}</span>}
          </div>
        </div>
      </Link>
      <div className="mt-auto grid gap-2 p-4 pt-2">
        {buyable && <button type="button" onClick={() => { add(product.slug, 1); toast.success(`${product.name} added to cart`, { action: { label: "View cart", onClick: () => navigate({ to: "/cart" }) } }); }} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"><ShoppingCart className="size-4" />Add to cart</button>}
        <button type="button" onClick={askAssistant} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-input px-3 text-xs font-semibold text-navy hover:border-primary hover:text-primary"><MessageCircle className="size-3.5" />Ask IPAC AI about this</button>
      </div>
    </article>
  );
}
