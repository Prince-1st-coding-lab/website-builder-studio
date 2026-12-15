import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CatalogShell } from "@/components/CatalogShell";
import { ProductCard } from "@/components/site/ProductCard";
import { buildCatalogIndex } from "@/lib/catalog";
import { catalogQueryOptions, useCatalog } from "@/lib/use-catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/categories/$category/$sub")({
  loader: async ({ params, context }) => {
    const cat = buildCatalogIndex(await context.queryClient.ensureQueryData(catalogQueryOptions)).findCategory(params.category);
    const sub = cat?.subs.find((s) => s.slug === params.sub);
    if (!cat || !sub) throw notFound();
    return { category: cat.slug, sub: sub.slug, name: sub.name, desc: sub.desc };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} | IPAC Technologies` : "Products | IPAC Technologies";
    const description = loaderData?.desc ?? "IT products and services in Rwanda.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, ...(loaderData ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  component: SubPage,
});

function SubPage() {
  const d = Route.useLoaderData();
  const cat = useCatalog().findCategory(d.category);
  const sub = cat?.subs.find((s) => s.slug === d.sub);
  if (!cat || !sub) return null;
  return (
    <CatalogShell crumbs={[<Link key="h" to="/">Home</Link>, <Link key="c" to="/categories/$category" params={{ category: cat.slug }}>{cat.name}</Link>, <span key="s">{sub.name}</span>]}>
      <h1 className="text-3xl font-bold tracking-tight text-navy">{sub.name}</h1>
      <p className="mt-2 text-muted-foreground">{sub.desc} Prices are indicative and confirmed by our team.</p>
      <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2">
        {cat.subs.map((s) => (
          <Link key={s.slug} to="/categories/$category/$sub" params={{ category: cat.slug, sub: s.slug }}
            className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium", s.slug === sub.slug ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary hover:text-primary")}>{s.name}</Link>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {sub.products.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </CatalogShell>
  );
}
