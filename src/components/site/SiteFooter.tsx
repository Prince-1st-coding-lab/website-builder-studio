import { Link } from "@tanstack/react-router";
import { PHONE_DISPLAY, PHONE_TEL, whatsappUrl } from "@/lib/contact";

export function SiteFooter() {
  return (
    <footer className="bg-navy-deep pb-24 text-navy-foreground md:pb-8">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="text-lg font-bold text-primary-foreground">IPAC TECHNOLOGIES</div>
          <p className="mt-3 max-w-xs text-sm text-navy-foreground/75">Reliable IT products, cybersecurity and professional technology services for individuals and businesses in Rwanda.</p>
        </div>
        <FooterCol title="Shop">
          <Link to="/products">All products</Link>
          <Link to="/categories/$category/$sub" params={{ category: "computers", sub: "laptops" }}>Laptops</Link>
          <Link to="/categories/$category" params={{ category: "software" }}>Software licences</Link>
          <Link to="/categories/$category" params={{ category: "cybersecurity" }}>Cybersecurity</Link>
        </FooterCol>
        <FooterCol title="Company">
          <Link to="/" hash="services">IT services</Link>
          <Link to="/" hash="about">About us</Link>
          <Link to="/cart">Your cart</Link>
          <Link to="/admin">Staff sign-in</Link>
        </FooterCol>
        <FooterCol title="Contact">
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp: {PHONE_DISPLAY}</a>
          <a href={PHONE_TEL}>Call: {PHONE_DISPLAY}</a>
          <span>Kigali, Rwanda</span>
        </FooterCol>
      </div>
      <div className="mx-auto mt-12 max-w-6xl border-t border-navy-foreground/15 px-5 pt-6 text-xs text-navy-foreground/60">© 2026 IPAC Technologies Ltd. All rights reserved.</div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-primary-foreground">{title}</h4>
      <div className="mt-4 flex flex-col gap-2.5 text-sm text-navy-foreground/75 [&_a:hover]:text-primary-foreground">{children}</div>
    </div>
  );
}
