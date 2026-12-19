import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ChevronDown, ChevronRight, Pencil, Plus, Search, SlidersHorizontal } from "lucide-react";
import { AdminError, AdminNotFound, EmptyState, SelectField } from "@/components/admin/AdminBits";
import { AVAILABILITY, ProductEditor } from "@/components/admin/ProductEditor";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { adminCategoriesQuery, adminProductsQuery, type AdminProduct } from "@/lib/admin";
import { parsePriceInput } from "@/lib/admin-logic";

export const Route = createFileRoute("/_authenticated/admin/products")({
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([queryClient.ensureQueryData(adminProductsQuery), queryClient.ensureQueryData(adminCategoriesQuery)]);
  },
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: ProductsPage,
});

type Patch = { price: number | null } | { availability: string } | { is_active: boolean } | { is_featured: boolean };
type Row = AdminProduct;
type ViewFilter = "all" | "visible" | "hidden" | "featured" | "unavailable";
const PAGE_SIZE = 20;

function ProductsPage() {
  const { data: products } = useSuspenseQuery(adminProductsQuery);
  const { data: categories } = useSuspenseQuery(adminCategoriesQuery);
  const queryClient = useQueryClient();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [viewFilter, setViewFilter] = useState<ViewFilter>("all");
  const [sort, setSort] = useState("name-asc");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string[]>(categories.filter((c) => c.parent_id === null).map((c) => c.id));
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const refresh = async () => {
    await Promise.all([queryClient.invalidateQueries({ queryKey: adminProductsQuery.queryKey }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]);
    await router.invalidate();
  };
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const childrenByParent = useMemo(() => {
    const map = new Map<string, typeof categories>();
    for (const c of categories) if (c.parent_id) map.set(c.parent_id, [...(map.get(c.parent_id) ?? []), c]);
    for (const list of map.values()) list.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
    return map;
  }, [categories]);
  const roots = categories.filter((c) => c.parent_id === null).sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  const categoryOptions = categories.filter((c) => c.parent_id !== null || !(childrenByParent.get(c.id)?.length)).map((c) => ({
    id: c.id,
    label: c.parent_id ? `${categoryById.get(c.parent_id)?.name ?? "Category"} › ${c.name}` : c.name,
  }));
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const p of products) result.set(p.category_id ?? "", (result.get(p.category_id ?? "") ?? 0) + 1);
    return result;
  }, [products]);
  const categoryIdsForFilter = (id: string) => {
    if (id === "all") return null;
    const children = childrenByParent.get(id) ?? [];
    return new Set([id, ...children.map((c) => c.id)]);
  };
  const q = search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const category = categoryById.get(p.category_id ?? "");
    const categoryIds = categoryIdsForFilter(categoryFilter);
    const matchesSearch = !q || [p.name, p.short_description, p.description, category?.name, categoryById.get(category?.parent_id ?? "")?.name].some((v) => v?.toLowerCase().includes(q));
    const matchesCategory = !categoryIds || categoryIds.has(p.category_id ?? "");
    const matchesView = viewFilter === "all" || (viewFilter === "visible" && p.is_active) || (viewFilter === "hidden" && !p.is_active) || (viewFilter === "featured" && p.is_featured) || (viewFilter === "unavailable" && p.availability !== "in_stock");
    return matchesSearch && matchesCategory && matchesView;
  });
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "name-desc") return b.name.localeCompare(a.name);
    if (sort === "price-asc") return Number(a.price ?? Infinity) - Number(b.price ?? Infinity);
    if (sort === "price-desc") return Number(b.price ?? -Infinity) - Number(a.price ?? -Infinity);
    if (sort === "category") return (categoryById.get(a.category_id ?? "")?.name ?? "").localeCompare(categoryById.get(b.category_id ?? "")?.name ?? "");
    return a.name.localeCompare(b.name);
  });
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const visibleCount = products.filter((p) => p.is_active).length;
  const featuredCount = products.filter((p) => p.is_featured).length;
  const update = useMutation({
    mutationFn: async (v: { id: string; patch: Patch }) => {
      const { error } = await supabase.from("products").update(v.patch).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: async () => { toast.success("Product updated"); await refresh(); },
    onError: () => toast.error("Could not update the product. Please try again."),
  });
  const chooseCategory = (id: string) => { setCategoryFilter(id); setPage(1); setViewFilter("all"); };
  const setView = (value: ViewFilter) => { setViewFilter(value); setPage(1); };
  const selectedCategory = categoryById.get(categoryFilter);
  const parentCategory = selectedCategory?.parent_id ? categoryById.get(selectedCategory.parent_id) : undefined;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy">Products <span className="font-normal text-muted-foreground">({filtered.length})</span></h2>
          <p className="mt-1 text-sm text-muted-foreground">Browse by category, find products quickly and manage your catalogue.</p>
        </div>
        <button type="button" onClick={() => setEditing("new")} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"><Plus className="size-4" />Add product</button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Summary label="Total products" value={products.length} />
        <Summary label="Visible" value={visibleCount} />
        <Summary label="Featured" value={featuredCount} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border bg-card p-3 xl:sticky xl:top-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-navy">Categories</h3>
            <span className="text-xs text-muted-foreground">{categories.length}</span>
          </div>
          <button type="button" onClick={() => chooseCategory("all")} className={`mb-1 flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm ${categoryFilter === "all" ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-muted"}`}>
            <span>All products</span><span className="text-xs tabular-nums">{products.length}</span>
          </button>
          <div className="space-y-0.5">
            {roots.map((root) => {
              const children = childrenByParent.get(root.id) ?? [];
              const total = children.reduce((n, c) => n + (counts.get(c.id) ?? 0), counts.get(root.id) ?? 0);
              const open = expanded.includes(root.id);
              return <div key={root.id}>
                <div className="flex items-center gap-1">
                  {children.length > 0 && <button type="button" aria-label={open ? `Collapse ${root.name}` : `Expand ${root.name}`} onClick={() => setExpanded((old) => open ? old.filter((x) => x !== root.id) : [...old, root.id])} className="grid size-7 shrink-0 place-items-center rounded hover:bg-muted">{open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</button>}
                  <button type="button" onClick={() => chooseCategory(root.id)} className={`flex min-w-0 flex-1 items-center justify-between rounded-lg px-2 py-2 text-left text-sm ${categoryFilter === root.id ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-muted"}`}>
                    <span className="truncate">{root.name}</span><span className="ml-2 text-xs tabular-nums text-muted-foreground">{total}</span>
                  </button>
                </div>
                {open && children.map((child) => <button key={child.id} type="button" onClick={() => chooseCategory(child.id)} className={`ml-7 flex w-[calc(100%-1.75rem)] items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs ${categoryFilter === child.id ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                  <span className="truncate">{child.name}</span><span className="ml-2 tabular-nums">{counts.get(child.id) ?? 0}</span>
                </button>)}
              </div>;
            })}
          </div>
        </aside>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Catalogue</span><ChevronRight className="size-3" />
            <button type="button" onClick={() => chooseCategory("all")} className={categoryFilter === "all" ? "font-semibold text-foreground" : "hover:text-foreground"}>All products</button>
            {selectedCategory && <><ChevronRight className="size-3" />{parentCategory && <><button type="button" onClick={() => chooseCategory(parentCategory.id)} className="hover:text-foreground">{parentCategory.name}</button><ChevronRight className="size-3" /></>}<span className="font-semibold text-foreground">{selectedCategory.name}</span></>}
          </div>

          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_190px]">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, description or category…" aria-label="Search products" /></div>
            <SelectField label="Sort products" value={sort} options={["name-asc", "name-desc", "price-asc", "price-desc", "newest"]} format={(v) => ({ "name-asc": "Name: A to Z", "name-desc": "Name: Z to A", "price-asc": "Price: low to high", "price-desc": "Price: high to low", category: "Category: A to Z" })[v] ?? v} onChange={(v) => { setSort(v); setPage(1); }} />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-b pb-2">
            <SlidersHorizontal className="mr-1 size-4 text-muted-foreground" />
            {([
              ["all", "All"],
              ["visible", "Visible"],
              ["hidden", "Hidden"],
              ["featured", "Featured"],
              ["unavailable", "Not in stock"],
            ] as [ViewFilter, string][]).map(([key, label]) => <button key={key} type="button" onClick={() => setView(key)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${viewFilter === key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{label}</button>)}
            <span className="ml-auto text-xs text-muted-foreground">{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
          </div>

          {pageRows.length === 0 ? <EmptyState>No products match these filters. Try another category or search term.</EmptyState> : (
            <div className="overflow-hidden rounded-xl border bg-card">
              <div className="hidden grid-cols-[minmax(0,1fr)_130px_145px_145px] gap-3 border-b bg-muted/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground md:grid">
                <span>Product</span><span>Price</span><span>Availability</span><span>Shop status</span>
              </div>
              <div className="divide-y">
                {pageRows.map((p) => <ProductRow key={p.id} p={p} categoryLabel={categoryOptions.find((c) => c.id === p.category_id)?.label ?? "No category"} busy={update.isPending} save={(patch) => update.mutate({ id: p.id, patch })} onEdit={() => setEditing(p)} />)}
              </div>
            </div>
          )}
          {filtered.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-1.5">
              <button type="button" disabled={currentPage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="h-8 rounded-md border px-3 font-medium text-foreground disabled:opacity-40">Previous</button>
              <span className="min-w-16 text-center tabular-nums">Page {currentPage} / {pageCount}</span>
              <button type="button" disabled={currentPage === pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))} className="h-8 rounded-md border px-3 font-medium text-foreground disabled:opacity-40">Next</button>
            </div>
          </div>}
        </div>
      </div>

      {editing !== null && <ProductEditor key={editing === "new" ? "new" : editing.id} product={editing === "new" ? null : editing} categories={categoryOptions} takenSlugs={products.map((p) => p.slug)} onClose={() => setEditing(null)} onChanged={refresh} />}
    </section>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl border bg-muted/30 p-3"><p className="text-[11px] text-muted-foreground">{label}</p><p className="mt-1 text-xl font-bold text-navy tabular-nums">{value}</p></div>;
}

function ProductRow({ p, categoryLabel, busy, save, onEdit }: { p: Row; categoryLabel: string; busy: boolean; save: (patch: Patch) => void; onEdit: () => void }) {
  const current = p.price === null ? null : Number(p.price);
  const [price, setPrice] = useState(current === null ? "" : String(current));
  const parsed = parsePriceInput(price);
  const dirty = parsed.ok && parsed.value !== current;
  const image = p.product_images?.[0]?.image_url;
  return (
    <article className="grid gap-3 p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_130px_145px_145px] md:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <div className="size-14 shrink-0 overflow-hidden rounded-lg border bg-muted sm:size-16">{image ? <img src={image} alt="" loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-[10px] text-muted-foreground">No photo</div>}</div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-navy">{p.name}</h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{categoryLabel}</p>
          <div className="mt-1 flex flex-wrap gap-1.5 text-[10px]">
            {p.kind === "service" && <span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground">Service</span>}
            {p.is_featured && <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">Featured</span>}
            {!p.is_active && <span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground">Hidden</span>}
          </div>
          <button type="button" onClick={onEdit} aria-label={`Edit ${p.name}`} className="mt-1 inline-flex h-7 items-center gap-1 rounded px-1.5 text-xs font-medium text-primary hover:bg-muted"><Pencil className="size-3" />Edit details</button>
        </div>
      </div>
      <form className="min-w-0" onSubmit={(e) => { e.preventDefault(); if (parsed.ok && dirty) save({ price: parsed.value }); }}>
        <label htmlFor={`price-${p.id}`} className="text-[11px] font-medium text-muted-foreground">Price (RWF)</label>
        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-1">
          <Input id={`price-${p.id}`} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="On request" aria-invalid={!parsed.ok} className="h-8 text-xs" />
          <button type="submit" disabled={!dirty || busy} className="h-8 rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground disabled:opacity-40">Save</button>
        </div>
        {!parsed.ok && <p role="alert" className="mt-1 text-[10px] text-destructive">{parsed.error}</p>}
      </form>
      <SelectField label="Availability" value={p.availability} options={Object.keys(AVAILABILITY)} format={(s) => AVAILABILITY[s] ?? s} disabled={busy} onChange={(v) => save({ availability: v })} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex items-center gap-2 text-xs"><Switch checked={p.is_active} disabled={busy} onCheckedChange={(v) => save({ is_active: v })} />Shown</label>
        <label className="flex items-center gap-2 text-xs"><Switch checked={p.is_featured} disabled={busy} onCheckedChange={(v) => save({ is_featured: v })} />Featured</label>
      </div>
    </article>
  );
}
