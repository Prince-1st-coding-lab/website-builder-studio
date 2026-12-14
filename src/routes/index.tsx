import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";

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

type Msg = { text: string; who: "bot" | "user" };

function reply(q: string) {
  const s = q.toLowerCase();
  if (s.includes("laptop")) return "We can help you choose a laptop. What will you mainly use it for: business, university, design, or everyday tasks? You can also share your preferred budget.";
  if (s.includes("kaspersky") || s.includes("antivirus")) return "IPAC can assist with Kaspersky security solutions for individuals and businesses. Tell me how many devices you want to protect, and whether this is for home or business use.";
  if (s.includes("quotation") || s.includes("quote")) return "Certainly. Please share the product or service you need, quantity, and your contact details. Our sales team can follow up with a formal quotation.";
  if (s.includes("support") || s.includes("problem") || s.includes("technical")) return "I can help you get started. Please describe the device, the problem you are experiencing, and any error message. For complex issues, I can direct you to our technical team.";
  if (s.includes("price") || s.includes("cost")) return "Prices and stock can change. Please tell me which product you are interested in so the IPAC team can confirm the latest price and availability.";
  return "Thanks for contacting IPAC Technologies. I can help with products, software licences, cybersecurity and IT services. For current availability and pricing, our team can confirm the details.";
}

const quick = [
  ["Choose a laptop", "I need help choosing a laptop"],
  ["Kaspersky licences", "I want to know about Kaspersky"],
  ["Request a quotation", "I need a product quotation"],
  ["Technical support", "I need technical support"],
] as const;

function Index() {
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const scroll = () => setTimeout(() => box.current?.scrollTo(0, box.current.scrollHeight), 0);
  const ask = (q: string) => {
    setMsgs((m) => [...m, { text: q, who: "user" }]);
    scroll();
    setTimeout(() => { setMsgs((m) => [...m, { text: reply(q), who: "bot" }]); scroll(); }, 450);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); const q = text.trim(); if (!q) return; setText(""); ask(q); };
  const close = () => setMenu(false);

  return (
    <>
      <div className="topbar"><div className="container"><span>Technology • Innovation • Trust</span><span>Rwanda | Serving individuals and businesses</span></div></div>
      <header><div className={`container nav${menu ? " open" : ""}`}>
        <a className="brand" href="#home"><img className="brand-logo" src="/ipac-logo.svg" alt="IPAC Technologies logo" /><div><strong>IPAC TECHNOLOGIES</strong><small>TECHNOLOGY • INNOVATION • TRUST</small></div></a>
        <nav onClick={close}><a href="#home">Home</a><a href="#products">Products</a><a href="#services">Services</a><a href="#about">About Us</a><a href="#contact">Contact</a></nav>
        <a className="nav-cta" href="#contact">Contact Us</a>
        <button className="menu" onClick={() => setMenu(!menu)} aria-label="Open menu">☰</button>
      </div></header>
      <main>
        <section className="hero" id="home"><div className="container hero-grid">
          <div><span className="eyebrow">YOUR TECHNOLOGY PARTNER</span><h1>Empowering Businesses Through Technology</h1>
            <p>Your trusted partner for computers, software, cybersecurity and professional IT solutions. We help individuals and organizations work smarter with reliable technology.</p>
            <div className="actions"><a className="btn" href="#products">Explore Products&nbsp; →</a><a className="btn secondary" href="#services">Our Services</a></div>
            <div className="hero-note"><span>Reliable IT products</span><span>Professional support</span><span>Business solutions</span></div></div>
          <div className="hero-art"><div className="screen"><div className="screen-top"><i className="dot" /><i className="dot" /><i className="dot" /></div>
            <div className="screen-body"><div className="screen-copy"><b>Technology that works for you.</b><small>Computers, software and solutions for modern work.</small></div><div className="device">▣</div></div></div>
            <div className="float-card">IPAC TECHNOLOGIES<small>IT products &amp; professional services</small></div></div>
        </div></section>
        <div className="trust-strip"><div className="container trust-items"><div><b>✓</b>Reliable technology solutions</div><div><b>✓</b>Support you can count on</div><div><b>✓</b>Solutions for every business</div></div></div>
        <section id="services"><div className="container"><div className="section-head"><span className="kicker">What we do</span><h2>Technology Solutions for Every Need</h2><p>From essential computer equipment to cybersecurity and IT support, IPAC helps keep you connected, protected and productive.</p></div>
          <div className="grid4">
            {[["💻","Computers & IT Equipment","Laptops, desktops, monitors, accessories and business hardware.","computers","Explore products →"],
              ["🛡️","Cybersecurity","Antivirus, endpoint protection and security solutions for organizations.","cybersecurity","Explore security →"],
              ["▤","Software & Licences","Microsoft products, productivity tools and genuine software licences.","software","Explore software →"],
              ["⚙","IT Support & Services","Installation, troubleshooting, maintenance and technology consulting.","it-support","Explore services →"]].map(([i,t,d,h,l]) => (
              <Link className="card" key={t} to="/categories/$category" params={{ category: h ?? "" }}><div className="visual">{i}</div><div className="card-content"><h3>{t}</h3><p>{d}</p><span className="text-link">{l}</span></div></Link>))}
          </div></div></section>
        <section className="products" id="products"><div className="container"><div className="section-head"><span className="kicker">Explore our range</span><h2>Featured Product Categories</h2><p>Find the technology you need for your home, office, school or business.</p></div>
          <div className="product-grid">
            {[["💻","Laptops","Business, education and professional laptops.","computers","laptops"],["🖥️","Desktop Computers","Reliable desktops and all-in-one computers.","computers","desktops"],["⌨️","Accessories & IT Equipment","Keyboards, mice, monitors, storage and more.","computers","accessories"],["🔐","Software Licences","Microsoft, Kaspersky and other software solutions.","software","microsoft-365"]].map(([i,t,d,c,sub]) => (
              <Link className="product" key={t} to="/categories/$category/$sub" params={{ category: c ?? "", sub: sub ?? "" }} style={{ display: "block", color: "inherit" }}><div className="product-art">{i}</div><h3>{t}</h3><p>{d}</p><span className="pill">View category</span></Link>))}
          </div><p style={{ textAlign: "center", margin: "28px 0 0" }}><a className="btn" href="#contact">Contact IPAC Technologies</a></p></div></section>
        <section id="about"><div className="container"><div className="section-head"><span className="kicker">Why IPAC Technologies</span><h2>A Technology Partner You Can Rely On</h2><p>We combine product knowledge, practical IT expertise and customer-focused service to help you choose and use the right technology.</p></div>
          <div className="why-grid">
            {[["✓","Reliable Solutions","Technology selected to meet your needs and budget."],["♧","Professional Support","Practical assistance before and after purchase."],["⌘","Business Focus","Products and services for organizations of different sizes."],["◎","Customer First","Clear guidance and responsive customer service."]].map(([i,t,d]) => (
              <div className="why" key={t}><div className="why-icon">{i}</div><h3>{t}</h3><p>{d}</p></div>))}
          </div></div></section>
        <div className="partners"><div className="container"><div className="section-head" style={{ marginBottom: 22 }}><span className="kicker">Technology ecosystem</span><h2 style={{ fontSize: 25 }}>Products from Recognized Technology Brands</h2></div>
          <div className="partner-row"><div className="partner"><span>Microsoft</span></div><div className="partner">KASPERSKY</div><div className="partner">HP</div><div className="partner">Lenovo</div><div className="partner">Dell</div></div>
          <p style={{ textAlign: "center", fontSize: 10, color: "#75869a", margin: "18px 0 0" }}>Brand names are shown for product-category illustration; display partner badges only where authorized.</p></div></div>
        <div className="cta-band" id="contact"><div className="container cta-inner"><div><h2>Need the Right Technology for Your Business?</h2><p>Talk to IPAC Technologies about products, software or IT support.</p></div><a className="btn secondary" href="https://wa.me/250789283820?text=Hello%20IPAC%20Technologies%2C%20I%20would%20like%20to%20make%20an%20inquiry." target="_blank" rel="noopener noreferrer">WhatsApp&nbsp; →</a><a className="btn secondary" href="tel:+250789283820">Call +250 789 283 820</a></div></div>
      </main>
      <footer><div className="container"><div className="footer-grid">
        <div><div className="footer-brand">IPAC TECHNOLOGIES</div><p>Your partner for reliable IT products, cybersecurity and professional technology services.</p></div>
        <div><h4>Quick Links</h4><a href="#home">Home</a><a href="#products">Products</a><a href="#services">Services</a><a href="#about">About Us</a></div>
        <div><h4>Our Solutions</h4><a href="#products">Laptops &amp; Desktops</a><a href="#products">Software Licences</a><a href="#services">Cybersecurity</a><a href="#services">IT Support</a></div>
        <div><h4>Contact</h4><a href="https://wa.me/250789283820" target="_blank" rel="noopener noreferrer">WhatsApp: +250 789 283 820</a><a href="tel:+250789283820">Call: +250 789 283 820</a><a href="#contact">Kigali, Rwanda</a></div>
      </div><div className="copyright">© 2026 IPAC Technologies Ltd. All rights reserved.</div></div></footer>
      <button className="chat-launch" onClick={() => setChat(!chat)} aria-label="Open IPAC AI Assistant">✦</button>
      <div className={`chat-panel${chat ? " open" : ""}`}>
        <div className="chat-head"><div className="bot-avatar">✦</div><div><strong>IPAC AI Assistant</strong><small>Virtual customer support</small></div><button className="chat-close" onClick={() => setChat(false)} aria-label="Close chat">×</button></div>
        <div className="chat-messages" ref={box}>
          <div className="msg bot">Hello! Welcome to IPAC Technologies. I'm your virtual assistant. How can I help you today?</div>
          <div className="quick">{quick.map(([l, q]) => <button key={l} onClick={() => ask(q)}>{l}</button>)}</div>
          {msgs.map((m, i) => <div key={i} className={`msg ${m.who}`}>{m.text}</div>)}
        </div>
        <form className="chat-input" onSubmit={submit}><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message..." autoComplete="off" aria-label="Message" /><button type="submit" aria-label="Send message">➤</button></form>
      </div>
    </>
  );
}
