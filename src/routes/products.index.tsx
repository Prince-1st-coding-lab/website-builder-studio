import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { CatalogShell } from "@/components/CatalogShell";
import { ProductCard } from "@/components/site/ProductCard";
import { useCatalog } from "@/lib/use-catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "All Products | IPAC Technologies" },
      { name: "description", content: "Browse laptops, desktops, monitors, accessories, software licences, cybersecurity and IT services from IPAC Technologies." },
      { property: "og:title", content: "All Products | IPAC Technologies" },
      { property: "og:description", content: "Computers, software, cybersecurity and IT services in Rwanda." },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { category } = Route.useSearch();
  const { allProducts, catalog } = useCatalog();
  const active = catalog.find((c) => c.slug === category);
  const list = active ? allProducts.filter((p) => p.category.slug === active.slug) : allProducts;
  const chip = (on: boolean) => cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:border-primary hover:text-primary");

  return (
    <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <span key="p">Products</span>]}>
      <h1 className="text-3xl font-bold tracking-tight text-navy">{active ? active.name : "All products"}</h1>
      <p className="mt-2 text-muted-foreground">{active ? active.desc : "Computers, software, cybersecurity and IT services."} Prices are indicative and confirmed by our team.</p>
      <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2" role="tablist" aria-label="Categories">
        <Link to="/products" search={{}} className={chip(!active)}>All</Link>
        {catalog.map((c) => (
          <Link key={c.slug} to="/products" search={{ category: c.slug }} className={chip(active?.slug === c.slug)}>{c.short}</Link>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{list.length} items</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </CatalogShell>
  );
}
