import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function CatalogShell({ crumbs, children }: { crumbs: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="topbar"><div className="container"><span>Technology • Innovation • Trust</span><span>Rwanda | Serving individuals and businesses</span></div></div>
      <header><div className="container nav">
        <Link className="brand" to="/"><img className="brand-logo" src="/ipac-logo.svg" alt="IPAC Technologies logo" /><div><strong>IPAC TECHNOLOGIES</strong><small>TECHNOLOGY • INNOVATION • TRUST</small></div></Link>
        <a className="nav-cta" href="/#contact">Contact Us</a>
      </div></header>
      <main><section><div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">{crumbs}</nav>
        {children}
        <p style={{ textAlign: "center", margin: "34px 0 0" }}><a className="btn" href="/#contact">Contact IPAC Technologies</a></p>
      </div></section></main>
    </>
  );
}
