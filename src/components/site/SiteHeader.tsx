import { Link } from "@tanstack/react-router";
import { Menu, Phone, ShoppingCart, Sparkles } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/contact";

const links: { label: string; to: "/" | "/products"; hash?: string }[] = [
  { label: "Home", to: "/" },
  { label: "Products", to: "/products" },
  { label: "Services", to: "/", hash: "services" },
  { label: "About", to: "/", hash: "about" },
  { label: "Contact", to: "/", hash: "contact" },
];

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="IPAC Technologies Ltd home">
      <img src="/ipac-logo.svg" alt="IPAC Technologies Ltd logo" width={44} height={44} className="size-10 shrink-0 sm:size-11" />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-base font-bold tracking-wide text-navy sm:text-lg">IPAC TECHNOLOGIES LTD</span>
        {!compact && <span className="hidden truncate text-[10px] sm:block font-semibold tracking-[0.14em] text-primary">TECHNOLOGY • INNOVATION • TRUST</span>}
      </span>
    </Link>
  );
}

function CartButton() {
  const { count, ready } = useCart();
  return (
    <Link to="/cart" className="relative inline-flex size-10 items-center justify-center rounded-lg text-navy transition-colors hover:bg-accent" aria-label={`Cart, ${ready ? count : 0} items`}>
      <ShoppingCart className="size-5" />
      {ready && count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">{count}</span>
      )}
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="hidden bg-navy-deep text-xs text-navy-foreground md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-2">
          <span>Computers, software, cybersecurity and IT support in Rwanda</span>
          <a href={PHONE_TEL} className="inline-flex items-center gap-1.5 hover:text-primary-foreground"><Phone className="size-3.5" />{PHONE_DISPLAY}</a>
        </div>
      </div>
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 md:h-[72px] md:flex md:justify-between">
        <Brand />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} to={l.to} {...(l.hash ? { hash: l.hash } : {})} className="rounded-md px-3 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:text-primary" activeProps={l.hash ? {} : { className: "text-primary" }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("ipac:open-assistant"))}
            className="hidden items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-2 text-sm font-bold text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary hover:text-primary-foreground lg:inline-flex"
            aria-label="Ask IPAC AI Assistant"
          >
            <Sparkles className="size-4" />
            <span>Ask IPAC AI</span>
          </button>
          <CartButton />
          <Link to="/" hash="contact" className="ml-2 hidden whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 lg:inline-flex">Contact us</Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="inline-flex size-10 items-center justify-center rounded-lg text-navy hover:bg-accent md:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-xs">
              <SheetHeader><SheetTitle className="text-left text-navy">Menu</SheetTitle></SheetHeader>
              <nav className="flex flex-col px-4" aria-label="Mobile">
                {links.map((l) => (
                  <Link key={l.label} to={l.to} {...(l.hash ? { hash: l.hash } : {})} onClick={() => setOpen(false)} className="border-b py-3.5 text-base font-semibold text-navy">{l.label}</Link>
                ))}
                <Link to="/cart" onClick={() => setOpen(false)} className="border-b py-3.5 text-base font-semibold text-navy">Cart</Link>
                <a href={PHONE_TEL} className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"><Phone className="size-4" />Call {PHONE_DISPLAY}</a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
