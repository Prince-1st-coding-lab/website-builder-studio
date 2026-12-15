import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Flame, Sparkles } from "lucide-react";
import type { ProductEntry } from "@/lib/catalog";
import { FALLBACK_IMAGE, formatRWF } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";

type Props = { products: ProductEntry[] };

export function TrendingProductsSlider({ products }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const isPausedRef = useRef(false);

  const scroll = (direction: "left" | "right") => {
    const track = trackRef.current;
    if (!track) return;

    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    if (direction === "right" && atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }

    track.scrollBy({
      left: direction === "right" ? track.clientWidth * 0.82 : -track.clientWidth * 0.82,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (products.length < 2) return;

    const interval = window.setInterval(() => {
      if (!isPausedRef.current && document.visibilityState === "visible") {
        scroll("right");
      }
    }, 4000);

    return () => window.clearInterval(interval);
  }, [products.length]);

  if (!products.length) return null;

  return (
    <section
      className="relative overflow-hidden bg-[linear-gradient(115deg,hsl(var(--secondary))_0%,hsl(var(--background))_55%,hsl(var(--secondary))_100%)] py-14 md:py-18"
      aria-labelledby="trending-products-title"
      onMouseEnter={() => { isPausedRef.current = true; }}
      onMouseLeave={() => { isPausedRef.current = false; }}
      onFocusCapture={() => { isPausedRef.current = true; }}
      onBlurCapture={() => { isPausedRef.current = false; }}
    >
      <div className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-5">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-extrabold tracking-[0.12em] text-primary uppercase">
              <Sparkles className="size-3.5" /> IPAC picks
            </p>
            <h2 id="trending-products-title" className="mt-3 text-2xl font-bold tracking-tight text-navy md:text-3xl">
              Trending products
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
              The products getting attention right now. Take a closer look.
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <button type="button" onClick={() => scroll("left")} aria-label="Scroll products left" className="flex size-10 items-center justify-center rounded-full border border-primary/20 bg-card text-navy shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground">
              <ArrowLeft className="size-4" />
            </button>
            <button type="button" onClick={() => scroll("right")} aria-label="Scroll products right" className="flex size-10 items-center justify-center rounded-full border border-primary/20 bg-card text-navy shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground">
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Trending products carousel"
          onTouchStart={() => { isPausedRef.current = true; }}
          onTouchEnd={() => { isPausedRef.current = false; }}
        >
          {products.map((product, index) => (
            <article key={product.slug} className="group relative w-[78%] min-w-[78%] snap-start overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-[0_12px_35px_-20px_hsl(var(--foreground)/0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_22px_45px_-22px_hsl(var(--primary)/0.45)] sm:w-[46%] sm:min-w-[46%] lg:w-[calc(25%-15px)] lg:min-w-[calc(25%-15px)]">
              <Link to="/products/$slug" params={{ slug: product.slug }} className="block h-full">
                <div className="relative overflow-hidden bg-[linear-gradient(145deg,hsl(var(--secondary)),hsl(var(--muted)))] p-2">
                  <div className="overflow-hidden rounded-xl [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-105">
                    <ProductImage image={product.images[0] ?? FALLBACK_IMAGE} alt={product.name} />
                  </div>
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1.5 text-[10px] font-black tracking-[0.12em] text-white shadow-lg">
                    <Flame className="size-3.5 text-amber-400" /> TRENDING
                  </span>
                  <span className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full border border-white/70 bg-white/90 text-navy shadow-sm">
                    <span className="text-xs font-black">{String(index + 1).padStart(2, "0")}</span>
                  </span>
                </div>
                <div className="p-4 md:p-5">
                  <p className="text-[10px] font-extrabold tracking-[0.14em] text-primary uppercase">{product.category.name}</p>
                  <h3 className="mt-2 line-clamp-2 min-h-12 text-base font-bold leading-snug text-navy transition-colors group-hover:text-primary">{product.name}</h3>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed pt-3">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">IPAC price</p>
                      <p className="mt-0.5 text-sm font-extrabold text-navy md:text-base">
                        {product.price === null ? "Price on request" : formatRWF(product.price)}
                      </p>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
        <p className="mt-1 text-center text-xs font-medium text-muted-foreground sm:hidden">Swipe to explore the featured picks <span aria-hidden="true">→</span></p>
      </div>
    </section>
  );
}
