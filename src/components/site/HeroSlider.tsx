import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const slides = [
  {
    eyebrow: "Computers & accessories",
    title: "The right technology to move your work forward.",
    description:
      "High-performance laptops, desktops, monitors and accessories for business, school and home.",
    primaryLabel: "Shop Products",
    secondaryLabel: "Get expert advice",
    image: "/images/hero-computers.webp",
    imageAlt: "Selection of computers, laptops and accessories",
  },
  {
    eyebrow: "Genuine software & cybersecurity",
    title: "Protect your work. Power your productivity.",
    description:
      "Find genuine antivirus, Microsoft Office, operating systems and practical security solutions for your organisation.",
    primaryLabel: "Explore Software",
    secondaryLabel: "Talk to our team",
    image: "/images/hero-security.webp",
    imageAlt: "Genuine software and cybersecurity solutions",
  },
  {
    eyebrow: "Professional IT solutions",
    title: "Reliable IT support, from setup to security.",
    description:
      "Keep your technology running with networking, repairs, maintenance and expert technical consulting.",
    primaryLabel: "IT Services",
    secondaryLabel: "Request a quote",
    image: "/images/hero-services.webp",
    imageAlt: "Professional IT networking and technical support services",
  },
] as const;

const arrowClass =
  "flex size-10 items-center justify-center rounded-full border border-primary-foreground/20 bg-navy/70 text-primary-foreground backdrop-blur transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground";

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const go = useCallback((step: number) => {
    setIndex((current) => (current + step + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    if (!playing || hovered) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") go(1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [playing, hovered, go]);

  return (
    <section
      aria-label="Featured IPAC Technologies solutions"
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden bg-navy text-primary-foreground"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-32 -top-40 size-136 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-48 left-1/4 size-96 rounded-full bg-brand-orange/10 blur-3xl" />
        <div className="absolute inset-0 bg-linear-to-r from-navy via-navy/95 to-navy/55" />
      </div>

      <div className="relative mx-auto grid min-h-136 max-w-7xl items-center gap-5 px-5 py-10 sm:px-8 md:min-h-144 md:grid-cols-2 md:gap-2 md:py-12 lg:min-h-156 lg:px-10">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <div
              key={slide.image}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${slides.length}: ${slide.eyebrow}`}
              aria-hidden={!active}
              inert={!active}
              className={cn(
                "col-span-full row-start-1 grid items-center gap-5 transition-opacity duration-500 motion-reduce:transition-none md:grid-cols-2 md:gap-2",
                active ? "relative opacity-100" : "pointer-events-none absolute inset-x-5 top-10 opacity-0 md:inset-x-8 lg:inset-x-10",
              )}
            >
              <div className={cn("order-2 z-10 min-w-0 md:order-1 md:py-8", active && "hero-copy-enter")}>
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-orange/40 bg-brand-orange/10 px-3 py-1.5 text-xs font-bold tracking-wide text-brand-orange">
                  <span className="size-1.5 rounded-full bg-brand-orange" />
                  {slide.eyebrow}
                </div>
                <h1 className="mt-5 max-w-2xl text-3xl leading-[1.08] font-extrabold tracking-tight text-primary-foreground sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl">
                  {slide.title}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-foreground/85 sm:text-lg">
                  {slide.description}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  {slideIndex === 0 ? (
                    <Link to="/products" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-navy-deep/20 transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-navy">
                      {slide.primaryLabel}<ArrowRight className="size-4" />
                    </Link>
                  ) : (
                    <Link to="/categories/$category" params={{ category: slideIndex === 1 ? "software" : "it-support" }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-navy-deep/20 transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-navy">
                      {slide.primaryLabel}<ArrowRight className="size-4" />
                    </Link>
                  )}
                  <Link
                    to="/"
                    hash="contact"
                    className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary-foreground/35 bg-primary-foreground/5 px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
                  >
                    {slide.secondaryLabel}
                  </Link>
                </div>
                <p className="mt-7 text-xs font-medium tracking-wide text-navy-foreground/65">
                  Trusted technology for homes and businesses in Kigali, Rwanda
                </p>
              </div>

              <div className={cn("relative order-1 flex min-h-52 items-center justify-center md:order-2 md:min-h-112 lg:min-h-128", active && "hero-art-enter")}>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous slide"
                  className={cn(arrowClass, "absolute left-0 top-1/2 z-20 -translate-y-1/2 md:left-1")}
                >
                  <ChevronLeft className="size-5" />
                </button>
                <div className="pointer-events-none absolute inset-8 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  width={1000}
                  height={800}
                  fetchPriority={slideIndex === 0 ? "high" : "auto"}
                  loading={slideIndex === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="hero-art-float relative z-10 max-h-64 w-full object-contain drop-shadow-2xl sm:max-h-80 md:max-h-108 lg:max-h-124"
                />
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next slide"
                  className={cn(arrowClass, "absolute right-0 top-1/2 z-20 -translate-y-1/2 md:right-1")}
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mx-auto flex max-w-7xl items-center justify-end px-5 pb-7 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2" aria-label="Choose a slide">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={`Show slide ${slideIndex + 1}: ${slide.eyebrow}`}
                aria-current={slideIndex === index}
                className={cn(
                  "h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground",
                  slideIndex === index ? "w-7 bg-brand-orange" : "w-2 bg-primary-foreground/40 hover:bg-primary-foreground/70",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            aria-pressed={playing}
            className={arrowClass}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
        <span className="sr-only" aria-live="polite">Slide {index + 1} of {slides.length}</span>
      </div>
    </section>
  );
}
