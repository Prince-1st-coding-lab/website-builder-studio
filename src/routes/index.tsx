import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Building2, Headset, MessageCircle, Phone, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { TrendingProductsSlider } from "@/components/site/TrendingProductsSlider";
import { HeroSlider } from "@/components/site/HeroSlider";
import { ProductImage } from "@/components/site/ProductImage";
import { FALLBACK_IMAGE } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";
import { PHONE_DISPLAY, PHONE_TEL, whatsappUrl } from "@/lib/contact";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IPAC Technologies | IT Products & Services in Rwanda" },
      { name: "description", content: "Computers, software licences, cybersecurity and professional IT support for individuals and businesses in Rwanda." },
      { property: "og:title", content: "IPAC Technologies | IT Products & Services in Rwanda" },
      { property: "og:description", content: "Computers, software licences, cybersecurity and professional IT support in Rwanda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const why = [
  { icon: BadgeCheck, title: "Genuine products", text: "Original hardware and licensed software from recognised brands." },
  { icon: Headset, title: "Expert advice", text: "Practical help choosing the right technology for your needs and budget." },
  { icon: Truck, title: "Delivery or pickup", text: "Collect from our office or have your order delivered in Kigali." },
  { icon: Building2, title: "Business ready", text: "Quotations, volume orders and support for organisations of any size." },
];

function SectionHead({ kicker, title, text, action }: { kicker: string; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-xl">
        <p className="text-xs font-bold tracking-[0.14em] text-primary uppercase">{kicker}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy md:text-3xl">{title}</h2>
        {text && <p className="mt-2 text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

function Index() {
  const { allProducts, catalog, findCategory } = useCatalog();
  const featured = allProducts.filter((p) => p.featured).slice(0, 8);
  const services = findCategory("it-support")?.subs.flatMap((s) => s.products) ?? [];

  return (
    <>
      <HeroSlider />

      <TrendingProductsSlider products={featured} />

      <section className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-5 py-6 text-sm font-medium text-foreground/80 md:grid-cols-4">
          {[[BadgeCheck, "Genuine products"], [ShieldCheck, "Warranty support"], [Truck, "Delivery or pickup"], [Headset, "Local expert help"]].map(([Icon, t]) => {
            const I = Icon as typeof BadgeCheck;
            return <div key={t as string} className="flex items-center gap-2"><I className="size-4 shrink-0 text-primary" />{t as string}</div>;
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20" id="products">
        <SectionHead kicker="Shop by category" title="Everything your home or office needs" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {catalog.map((c) => (
            <Link key={c.slug} to="/categories/$category" params={{ category: c.slug }} className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-[0_12px_32px_-12px] hover:shadow-navy/25">
              <ProductImage image={c.image} alt={c.name} />
              <div className="p-4">
                <h3 className="font-semibold text-navy">{c.name}</h3>
                <p className="mt-1 hidden text-sm text-muted-foreground sm:block">{c.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Browse <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-muted py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHead kicker="Featured" title="Popular products" text="Indicative prices. Our team confirms current price and stock with every order."
            action={<Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">View all products <ArrowRight className="size-4" /></Link>} />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20" id="services">
        <SectionHead kicker="IT services" title="Professional support beyond the sale" text="From setting up new computers to maintaining your office network, our technicians keep your technology working." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <Link key={s.slug} to="/products/$slug" params={{ slug: s.slug }} className="group overflow-hidden rounded-xl border bg-card">
              <ProductImage image={s.images[0] ?? FALLBACK_IMAGE} alt={s.name} />
              <div className="p-4">
                <h3 className="font-semibold text-navy">{s.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Request a quote <ArrowRight className="size-3.5" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden border-y bg-secondary py-16 md:py-24" id="about">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="group relative">
              <div className="absolute -left-3 -top-3 h-28 w-28 rounded-tl-2xl border-l-2 border-t-2 border-primary/50 sm:-left-5 sm:-top-5" />
              <div className="relative overflow-hidden rounded-2xl bg-navy shadow-xl shadow-navy/10">
                <img
                  src="/images/hero-computers.webp"
                  alt="Professional computers and technology solutions"
                  loading="lazy"
                  className="aspect-[5/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white sm:bottom-7 sm:left-7 sm:right-7">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-white/70 uppercase">Technology, made practical</p>
                    <p className="mt-1 text-lg font-semibold sm:text-xl">Your needs. Our expertise.</p>
                  </div>
                  <span className="rounded-full border border-white/35 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em]">IPAC / RW</span>
                </div>
              </div>
              <div className="absolute -bottom-5 right-4 rounded-xl border border-border bg-card px-4 py-3 shadow-lg sm:right-7">
                <p className="text-[10px] font-bold tracking-[0.15em] text-primary uppercase">Your local tech partner</p>
                <p className="mt-1 text-sm font-semibold text-navy">Based in Rwanda</p>
              </div>
            </div>

            <div className="pt-2 lg:py-4">
              <p className="flex items-center gap-3 text-xs font-bold tracking-[0.16em] text-primary uppercase">
                <span className="h-px w-8 bg-primary" /> A little about us
              </p>
              <h2 className="mt-5 max-w-xl text-3xl font-bold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-[2.7rem]">
                Technology that moves your world <span className="text-primary">forward.</span>
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
                At IPAC Technologies, we make choosing and using technology simpler. We bring together dependable products, hands-on technical knowledge and responsive local support for people and businesses across Rwanda.
              </p>
              <div className="mt-7 flex items-center gap-3 border-l-2 border-primary/50 pl-4">
                <img src="/ipac-logo.svg" alt="IPAC Technologies" className="h-9 w-auto max-w-[112px] object-contain" />
                <div>
                  <p className="text-sm font-bold tracking-wide text-navy">IPAC TECHNOLOGIES</p>
                  <p className="text-xs text-muted-foreground">Technology with purpose.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-0 border-t border-border/80 sm:grid-cols-3">
            {[
              { number: "01", title: "Know-how you can trust", text: "Clear guidance grounded in practical IT experience." },
              { number: "02", title: "Solutions that fit", text: "The right technology for your needs and your budget." },
              { number: "03", title: "Support that stays", text: "A local team ready to help beyond the purchase." },
            ].map((item) => (
              <div key={item.number} className="group border-b border-border/80 py-5 sm:border-b-0 sm:px-6 sm:first:pl-0 sm:last:pr-0 sm:not-last:border-r">
                <p className="text-xs font-bold tracking-[0.14em] text-primary">{item.number}</p>
                <h3 className="mt-3 font-semibold text-navy">{item.title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-6 text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-center text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">Products from recognised technology brands</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-xl font-bold text-navy/60">
          {["Microsoft", "Kaspersky", "HP", "Lenovo", "Dell"].map((b) => <span key={b}>{b}</span>)}
        </div>
      </section>

      <section className="bg-navy text-primary-foreground" id="contact">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Need help choosing the right technology?</h2>
            <p className="mt-2 text-navy-foreground/85">Talk to IPAC Technologies about products, quotations or IT support. Kigali, Rwanda.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-whatsapp px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"><MessageCircle className="size-4" />WhatsApp us</a>
            <a href={PHONE_TEL} className="inline-flex items-center gap-2 rounded-lg border border-primary-foreground/40 px-5 py-3 text-sm font-semibold hover:bg-primary-foreground/10"><Phone className="size-4" />{PHONE_DISPLAY}</a>
          </div>
        </div>
      </section>
    </>
  );
}
