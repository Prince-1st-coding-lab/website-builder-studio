import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CatalogShell } from "@/components/CatalogShell";
import { findCategory } from "@/lib/catalog";

export const Route = createFileRoute("/categories/$category/$sub")({
  loader: ({ params }) => {
    const cat = findCategory(params.category);
    const sub = cat?.subs.find((s) => s.slug === params.sub);
    if (!cat || !sub) throw notFound();
    return { category: cat.slug, sub: sub.slug, name: sub.name, desc: sub.desc };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} | IPAC Technologies` : "Products | IPAC Technologies";
    const description = loaderData?.desc ?? "IT products and services in Rwanda.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: SubPage,
});

function SubPage() {
  const d = Route.useLoaderData();
  const cat = findCategory(d.category);
  const sub = cat?.subs.find((s) => s.slug === d.sub);
  if (!cat || !sub) return null;
  return (
    <CatalogShell crumbs={<><Link to="/">Home</Link><span>›</span><Link to="/categories/$category" params={{ category: cat.slug }}>{cat.name}</Link><span>›</span><span>{sub.name}</span></>}>
      <div className="section-head"><span className="kicker">{cat.name}</span><h2>{sub.name}</h2><p>{sub.desc} Contact us to confirm current price and availability.</p></div>
      <div className="product-grid">
        {sub.products.map((p) => (
          <div className="product" key={p.name}><div className="product-art">{p.icon}</div><h3>{p.name}</h3><p>{p.desc}</p><a className="pill" href="/#contact">Ask for price</a></div>
        ))}
      </div>
    </CatalogShell>
  );
}
