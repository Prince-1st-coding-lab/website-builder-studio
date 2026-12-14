import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Flame } from "lucide-react";
import type { ProductEntry } from "@/lib/catalog";
import { formatRWF } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";

type Props = { products: ProductEntry[] };

export function TrendingProductsSlider({ products }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction === "right" ? track.clientWidth * 0.82 : -track.clientWidth * 0.82,
      behavior: "smooth",
    });
  };

  if (!products.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:py-16" aria-labelledby="trending-products-title">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-primary uppercase">
            <Flame className="size-4" /> Popular right now
          </p>
          <h2 id="trending-products-title" className="mt-2 text-2xl font-bold tracking-tight text-navy md:text-3xl">
            Trending products
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
            Explore popular technology picks from IPAC Technologies.
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <button type="button" onClick={() => scroll("left")} aria-label="Scroll products left" className="flex size-10 items-center justify-center rounded-full border bg-background text-foreground transition-colors hover:border-primary hover:text-primary">
            <ArrowLeft className="size-4" />
          </button>
          <button type="button" onClick={() => scroll("right")} aria-label="Scroll products right" className="flex size-10 items-center justify-center rounded-full border bg-background text-foreground transition-colors hover:border-primary hover:text-primary">
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      <div ref={trackRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Trending products carousel">
        {products.map((product) => (
          <article key={product.slug} className="w-[72%] min-w-[72%] snap-start overflow-hidden rounded-xl border bg-card sm:w-[42%] sm:min-w-[42%] lg:w-[calc(25%-12px)] lg:min-w-[calc(25%-12px)]">
            <Link to="/products/$slug" params={{ slug: product.slug }} className="group block h-full">
              <div className="relative">
                <ProductImage image={product.images[0]} alt={product.name} />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-primary-foreground shadow-sm">
                  <Flame className="size-3" /> TRENDING
                </span>
              </div>
              <div className="p-4">
                <p className="text-xs text-muted-foreground">{product.category.name}</p>
                <h3 className="mt-1 line-clamp-2 min-h-12 font-semibold text-navy transition-colors group-hover:text-primary">{product.name}</h3>
                <p className="mt-2 text-sm font-bold text-foreground">
                  {product.price === null ? "Price on request" : formatRWF(product.price)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  View product <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground sm:hidden">Swipe to explore more products</p>
    </section>
  );
}
