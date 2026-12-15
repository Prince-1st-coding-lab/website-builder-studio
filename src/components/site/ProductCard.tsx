import { Link } from "@tanstack/react-router";
import { FALLBACK_IMAGE, formatRWF, type Product } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";
import { AvailabilityBadge } from "./AvailabilityBadge";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0] ?? FALLBACK_IMAGE;
  return (
    <Link to="/products/$slug" params={{ slug: product.slug }} className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-[0_12px_32px_-12px] hover:shadow-navy/25 focus-visible:ring-2 focus-visible:ring-ring">
      <ProductImage image={image} alt={product.name} className="transition-transform duration-300 group-hover:[&_img]:scale-[1.03] [&_img]:transition-transform [&_img]:duration-300" />
      <div className="flex flex-1 flex-col p-4">
        <AvailabilityBadge value={product.availability} kind={product.kind} />
        <h3 className="mt-2 text-[15px] leading-snug font-semibold text-navy">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.desc}</p>
        <div className="mt-auto pt-4 text-sm font-bold text-foreground">
          {product.price !== null ? formatRWF(product.price) : <span className="text-primary">{product.kind === "service" ? "Request a quote" : "Price on request"}</span>}
        </div>
      </div>
    </Link>
  );
}
