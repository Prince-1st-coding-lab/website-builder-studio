import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CatalogShell } from "@/components/CatalogShell";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductImage } from "@/components/site/ProductImage";
import { buildCatalogIndex } from "@/lib/catalog";
import { catalogQueryOptions, useCatalog } from "@/lib/use-catalog";

export const Route = createFileRoute("/categories/$category/")({
  loader: async ({ params, context }) => {
    const cat = buildCatalogIndex(await context.queryClient.ensureQueryData(catalogQueryOptions)).findCategory(params.category);
    if (!cat) throw notFound();
    return { slug: cat.slug, name: cat.name, desc: cat.desc };
  },
  head: ({ loaderData }) => {
    const c = loaderData;
    const title = c ? `${c.name} | IPAC Technologies` : "Category | IPAC Technologies";
    const description = c?.desc ?? "IT products and services in Rwanda.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, ...(c ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useLoaderData();
  const cat = useCatalog().findCategory(slug);
  if (!cat) return null;
  return (
    <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <Link key="p" to="/products">Products</Link>, <span key="c">{cat.name}</span>]}>
      <h1 className="text-3xl font-bold tracking-tight text-navy">{cat.name}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{cat.desc}</p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cat.subs.map((s) => (
          <Link key={s.slug} to="/categories/$category/$sub" params={{ category: cat.slug, sub: s.slug }} className="group overflow-hidden rounded-xl border bg-card">
            <ProductImage image={s.image} alt={s.name} />
            <div className="p-4">
              <h2 className="font-semibold text-navy">{s.name}</h2>
              <p className="mt-1 hidden text-sm text-muted-foreground sm:block">{s.desc}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">{s.products.length} items <ArrowRight className="size-3.5" /></span>
            </div>
          </Link>
        ))}
      </div>
      {cat.subs.map((s) => (
        <section key={s.slug} className="mt-14">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-xl font-bold text-navy">{s.name}</h2>
            <Link to="/categories/$category/$sub" params={{ category: cat.slug, sub: s.slug }} className="text-sm font-semibold text-primary hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {s.products.slice(0, 4).map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      ))}
    </CatalogShell>
  );
}
