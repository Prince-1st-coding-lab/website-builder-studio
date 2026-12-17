import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pause, Play, ShoppingCart } from "lucide-react";
import type { ProductEntry } from "@/lib/catalog";
import { FALLBACK_IMAGE, formatRWF } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type Props = { products: ProductEntry[] };

const arrowClass =
  "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card text-navy shadow-lg ring-1 ring-navy/10 transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function TrendingProductsSlider({ products }: Props) {
  const count = products.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") go(1);
    }, 5000);
    return () => window.clearInterval(id);
  }, [playing, hovered, count, go]);

  if (!count) return null;
  const active = Math.min(index, count - 1);

  return (
    <section
      className="relative overflow-hidden bg-linear-to-br from-background via-secondary to-primary/15"
      aria-labelledby="trending-products-title"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-primary/15 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-5 pt-10 pb-24 md:pt-14 md:pb-28">
        <h2 id="trending-products-title" className="sr-only">Trending products</h2>

        <div className="grid">
          {products.map((product, i) => {
            const shown = i === active;
            return (
              <div
                key={product.slug}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${product.name}`}
                aria-hidden={!shown}
                inert={!shown}
                className={cn(
                  "col-start-1 row-start-1 grid items-center gap-8 transition-opacity duration-500 md:grid-cols-2 md:gap-10",
                  shown ? "opacity-100" : "pointer-events-none opacity-0",
                )}
              >
                <div className="order-2 min-w-0 md:order-1">
                  <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Trending now · {product.category.name}</p>
                  <h3 className="mt-3 text-3xl leading-[1.1] font-extrabold tracking-tight text-navy md:text-4xl lg:text-5xl">{product.name}</h3>
                  <p className="mt-4 line-clamp-3 max-w-md text-base text-foreground/75 md:text-lg">{product.desc}</p>
                  <p className="mt-5 text-2xl font-extrabold text-primary">
                    {product.price === null ? (product.kind === "service" ? "Request a quote" : "Price on request") : formatRWF(product.price)}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link to="/products/$slug" params={{ slug: product.slug }} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-colors hover:bg-primary/90">
                      <ShoppingCart className="size-4" /> Shop now
                    </Link>
                    <Link to="/products" className="inline-flex items-center rounded-full border-2 border-primary bg-card px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
                      Explore all products
                    </Link>
                  </div>
                </div>

                <div className="relative order-1 px-6 md:order-2 md:px-8">
                  <Link to="/products/$slug" params={{ slug: product.slug }} className="block overflow-hidden rounded-3xl bg-card shadow-[0_30px_60px_-30px] shadow-navy/50 ring-1 ring-navy/10">
                    <img
                      src={product.images[0] ?? FALLBACK_IMAGE}
                      alt={product.name}
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </Link>
                  <span className="absolute -top-3 left-2 -rotate-6 rounded-md bg-navy px-3 py-1 text-xs font-black tracking-wider text-primary-foreground uppercase shadow-lg md:left-4 md:text-sm">
                    Special
                    <span className="mt-0.5 -mx-3 -mb-1 block rounded-b-md bg-brand-orange px-3 py-1 text-navy-deep">Trending</span>
                  </span>
                </div>
              </div>
            );
          })}

          {count > 1 && (
            <div className="pointer-events-none col-start-1 row-start-1 grid items-center md:grid-cols-2 md:gap-10">
              <div className="pointer-events-auto relative aspect-[4/3] self-start md:col-start-2 md:self-center">
                <button type="button" onClick={() => go(-1)} aria-label="Previous product" className={cn(arrowClass, "left-0")}>
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next product" className={cn(arrowClass, "right-0")}>
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {count > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              {products.map((product, i) => (
                <button
                  key={product.slug}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${product.name}`}
                  aria-current={i === active}
                  className={cn("h-2.5 rounded-full transition-all", i === active ? "w-7 bg-primary" : "w-2.5 bg-navy/25 hover:bg-navy/50")}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              className="flex size-8 items-center justify-center rounded-full bg-card text-navy shadow-sm ring-1 ring-navy/10 transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            </button>
          </div>
        )}
      </div>

      <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full md:h-20">
        <path className="fill-primary" d="M0 70 C 240 20 480 110 760 70 C 1040 30 1240 20 1440 60 L1440 120 L0 120 Z" />
        <path className="fill-navy" d="M0 95 C 300 50 560 125 820 95 C 1080 65 1260 60 1440 90 L1440 120 L0 120 Z" />
      </svg>
    </section>
  );
}
