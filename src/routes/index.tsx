import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Building2, Headset, MessageCircle, Phone, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { TrendingProductsSlider } from "@/components/site/TrendingProductsSlider";
import { ProductImage } from "@/components/site/ProductImage";
import { allProducts, catalog, findCategory, productImage } from "@/lib/catalog";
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

const featuredSlugs = ["hp-probook-450", "lenovo-thinkpad-e14", "hp-prodesk-400", "dell-p2422h", "kaspersky-plus", "microsoft-365-personal", "windows-11-pro", "external-hdd-1tb"];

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
  const featured = featuredSlugs.map((s) => allProducts.find((p) => p.slug === s)).filter((p) => p !== undefined);
  const services = findCategory("it-support")?.subs.flatMap((s) => s.products) ?? [];
  const hero = productImage("hero");

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-primary-foreground">
        {hero && <img src={hero} alt="" width={1600} height={900} className="absolute inset-0 size-full object-cover opacity-35 lg:left-1/3 lg:w-2/3 lg:opacity-100" />}
        <div className="absolute inset-0 bg-navy/70 lg:bg-linear-to-r lg:from-navy lg:from-40% lg:via-navy/85 lg:to-navy/10" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-28">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[0.16em] text-navy-foreground/80 uppercase">IPAC Technologies · Kigali</p>
            <h1 className="mt-4 text-4xl leading-[1.08] font-bold tracking-tight md:text-5xl">Technology products and IT solutions you can rely on</h1>
            <p className="mt-5 text-lg text-navy-foreground/90">Laptops, computers, genuine software and cybersecurity, with professional IT support for homes and businesses.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">Shop products <ArrowRight className="size-4" /></Link>
              <Link to="/" hash="services" className="inline-flex items-center rounded-lg border border-primary-foreground/40 px-5 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/10">IT services</Link>
            </div>
          </div>
        </div>
      </section>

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
              <ProductImage image={s.images[0] ?? "service-setup"} alt={s.name} />
              <div className="p-4">
                <h3 className="font-semibold text-navy">{s.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Request a quote <ArrowRight className="size-3.5" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y bg-secondary py-16 md:py-20" id="about">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-primary uppercase">About IPAC</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy md:text-3xl">A technology partner for Rwandan homes and businesses</h2>
            <p className="mt-4 text-muted-foreground">IPAC Technologies combines product knowledge, practical IT expertise and customer-focused service, helping you choose the right technology and keep it running.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {why.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-xs"><Icon className="size-5" /></div>
                <div><h3 className="font-semibold text-navy">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>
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
