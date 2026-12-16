import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminError, AdminNotFound, EmptyState, SelectField } from "@/components/admin/AdminBits";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { adminProductsQuery } from "@/lib/admin";
import { parsePriceInput } from "@/lib/admin-logic";

export const Route = createFileRoute("/_authenticated/admin/products")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminProductsQuery),
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: ProductsPage,
});

const AVAILABILITY: Record<string, string> = { in_stock: "In stock", limited_stock: "Limited stock", on_order: "Available on order" };
type Patch = { price: number | null } | { availability: string } | { is_active: boolean } | { is_featured: boolean };
type Row = Awaited<ReturnType<NonNullable<typeof adminProductsQuery.queryFn>>>[number];

function ProductsPage() {
  const { data: products } = useSuspenseQuery(adminProductsQuery);
  const queryClient = useQueryClient();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const update = useMutation({
    mutationFn: async (v: { id: string; patch: Patch }) => {
      const { error } = await supabase.from("products").update(v.patch).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Product updated");
      // The shop reads the same products, so refresh it too.
      await Promise.all([queryClient.invalidateQueries({ queryKey: adminProductsQuery.queryKey }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]);
      await router.invalidate();
    },
    onError: () => toast.error("Could not update the product. Please try again."),
  });

  const q = search.trim().toLowerCase();
  const shown = q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;

  return (
    <section>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px] sm:items-end">
        <div>
          <h2 className="text-lg font-semibold text-navy">Products <span className="font-normal text-muted-foreground">({shown.length})</span></h2>
          <p className="text-sm text-muted-foreground">Change prices, stock and what is shown in the shop.</p>
        </div>
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" />
      </div>
      <div className="mt-4 space-y-3">
        {shown.length === 0 && <EmptyState>No products match your search.</EmptyState>}
        {shown.map((p) => <ProductRow key={p.id} p={p} busy={update.isPending} save={(patch) => update.mutate({ id: p.id, patch })} />)}
      </div>
    </section>
  );
}

function ProductRow({ p, busy, save }: { p: Row; busy: boolean; save: (patch: Patch) => void }) {
  const current = p.price === null ? null : Number(p.price);
  const [price, setPrice] = useState(current === null ? "" : String(current));
  const parsed = parsePriceInput(price);
  const dirty = parsed.ok && parsed.value !== current;

  return (
    <article className="grid gap-4 rounded-xl border bg-card p-4 lg:grid-cols-[minmax(0,1fr)_230px_180px_auto] lg:items-end">
      <div className="min-w-0">
        <h3 className="font-semibold text-navy">{p.name}</h3>
        <p className="text-xs text-muted-foreground">{p.categories?.name ?? "No category"}{p.kind === "service" ? " · Service (quoted, not sold online)" : ""}</p>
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
