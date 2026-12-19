import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";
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

function ProductsPage() {
  const { data: products } = useSuspenseQuery(adminProductsQuery);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: categories } = useSuspenseQuery(adminCategoriesQuery);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  // "new" adds a product, a product edits it, null keeps the editor closed.
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  // The shop reads the same products, so refresh it too.
  const refresh = async () => {
    await Promise.all([queryClient.invalidateQueries({ queryKey: adminProductsQuery.queryKey }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]);
    await router.invalidate();
  };
  // Products sit in subcategories; a main category without any can hold them directly.
  const categoryOptions = categories
    .filter((c) => c.parent_id !== null)
    .map((c) => ({ id: c.id, label: `${categories.find((p) => p.id === c.parent_id)?.name ?? ""} › ${c.name}` }));
  const update = useMutation({
    mutationFn: async (v: { id: string; patch: Patch }) => {
      const { error } = await supabase.from("products").update(v.patch).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Product updated");
      await refresh();
    },
    onError: () => toast.error("Could not update the product. Please try again."),
  });

  const q = search.trim().toLowerCase();
  const shown = products.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (categoryFilter === "all" || p.category_id === categoryFilter));
  const visibleCount = products.filter((p) => p.is_active).length;
  const featuredCount = products.filter((p) => p.is_featured).length;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy">Products <span className="font-normal text-muted-foreground">({shown.length})</span></h2>
          <p className="mt-1 text-sm text-muted-foreground">Manage catalogue, pricing, availability and visibility.</p>
        </div>
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" />
        <button type="button" onClick={() => setEditing("new")} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"><Plus className="size-4" />Add product</button>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl border bg-muted/30 p-3"><p className="text-[11px] text-muted-foreground">Total products</p><p className="mt-1 text-xl font-bold text-navy">{products.length}</p></div>
        <div className="rounded-xl border bg-muted/30 p-3"><p className="text-[11px] text-muted-foreground">Visible</p><p className="mt-1 text-xl font-bold text-navy">{visibleCount}</p></div>
        <div className="rounded-xl border bg-muted/30 p-3"><p className="text-[11px] text-muted-foreground">Featured</p><p className="mt-1 text-xl font-bold text-navy">{featuredCount}</p></div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name…" aria-label="Search products" />
        <SelectField label="Category" value={categoryFilter} options={["all", ...categoryOptions.map((c) => c.id)]} format={(id) => id === "all" ? "All categories" : categoryOptions.find((c) => c.id === id)?.label ?? id} onChange={setCategoryFilter} />
      </div>
      <div className="mt-4 space-y-3">
        {shown.length === 0 && <EmptyState>No products match your search.</EmptyState>}
        {shown.map((p) => <ProductRow key={p.id} p={p} busy={update.isPending} save={(patch) => update.mutate({ id: p.id, patch })} onEdit={() => setEditing(p)} />)}
      </div>
      {editing !== null && (
        <ProductEditor
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? null : editing}
          categories={categoryOptions}
          takenSlugs={products.map((p) => p.slug)}
          onClose={() => setEditing(null)}
          onChanged={refresh}
        />
      )}
    </section>
  );
}

function ProductRow({ p, busy, save, onEdit }: { p: Row; busy: boolean; save: (patch: Patch) => void; onEdit: () => void }) {
  const current = p.price === null ? null : Number(p.price);
  const [price, setPrice] = useState(current === null ? "" : String(current));
  const parsed = parsePriceInput(price);
  const dirty = parsed.ok && parsed.value !== current;

  return (
    <article className="grid gap-4 rounded-xl border bg-card p-4 lg:grid-cols-[minmax(0,1fr)_230px_180px_auto] lg:items-end">
      <div className="min-w-0">
        <h3 className="font-semibold text-navy">{p.name}</h3>
        <p className="text-xs text-muted-foreground">{p.categories?.name ?? "No category"}{p.kind === "service" ? " · Service (quoted, not sold online)" : ""}</p>
        <button type="button" onClick={onEdit} aria-label={`Edit ${p.name}`} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-md border border-input bg-background px-2.5 text-xs font-medium hover:bg-muted"><Pencil className="size-3.5" />Edit details</button>
      </div>
      <form className="min-w-0" onSubmit={(e) => { e.preventDefault(); if (parsed.ok && dirty) save({ price: parsed.value }); }}>
        <label htmlFor={`price-${p.id}`} className="text-xs font-medium text-muted-foreground">Price (RWF)</label>
        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Input id={`price-${p.id}`} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="On request" aria-invalid={!parsed.ok} />
          <button type="submit" disabled={!dirty || busy} className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">Save</button>
        </div>
        {!parsed.ok && <p role="alert" className="mt-1 text-xs text-destructive">{parsed.error}</p>}
      </form>
      <SelectField label="Availability" value={p.availability} options={Object.keys(AVAILABILITY)} format={(s) => AVAILABILITY[s] ?? s} disabled={busy} onChange={(v) => save({ availability: v })} />
      <div className="flex gap-5 lg:pb-2">
        <label className="flex items-center gap-2 text-sm"><Switch checked={p.is_active} disabled={busy} onCheckedChange={(v) => save({ is_active: v })} />Shown</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={p.is_featured} disabled={busy} onCheckedChange={(v) => save({ is_featured: v })} />Featured</label>
      </div>
    </article>
  );
}
