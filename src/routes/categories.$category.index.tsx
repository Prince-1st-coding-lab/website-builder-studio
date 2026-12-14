import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CatalogShell } from "@/components/CatalogShell";
import { findCategory } from "@/lib/catalog";

export const Route = createFileRoute("/categories/$category/")({
  loader: ({ params }) => {
    const cat = findCategory(params.category);
    if (!cat) throw notFound();
    return { slug: cat.slug };
  },
  head: ({ loaderData }) => {
    const c = loaderData ? findCategory(loaderData.slug) : undefined;
    const title = c ? `${c.name} | IPAC Technologies` : "Category | IPAC Technologies";
    const description = c?.desc ?? "IT products and services in Rwanda.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useLoaderData();
  const cat = findCategory(slug);
  if (!cat) return null;
  return (
    <CatalogShell crumbs={<><Link to="/">Home</Link><span>›</span><span>{cat.name}</span></>}>
      <div className="section-head"><span className="kicker">Choose a category</span><h2>{cat.name}</h2><p>{cat.desc}</p></div>
      <div className="grid4">
        {cat.subs.map((s) => (
          <Link className="card" key={s.slug} to="/categories/$category/$sub" params={{ category: cat.slug, sub: s.slug }}>
            <div className="visual">{s.icon}</div>
            <div className="card-content"><h3>{s.name}</h3><p>{s.desc}</p><span className="text-link">View products →</span></div>
          </Link>
        ))}
      </div>
    </CatalogShell>
  );
}
