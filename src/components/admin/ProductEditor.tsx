import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { SelectField } from "@/components/admin/AdminBits";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { AdminProduct } from "@/lib/admin";
import { parsePriceInput, parseSpecs, uniqueSlug } from "@/lib/admin-logic";

export const AVAILABILITY: Record<string, string> = { in_stock: "In stock", limited_stock: "Limited stock", on_order: "Available on order" };
const KINDS: Record<string, string> = { product: "Product (sold online)", service: "Service (quoted on WhatsApp)" };
const bySort = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order;
const label = "text-xs font-medium text-muted-foreground";

export type CategoryOption = { id: string; label: string };

type Props = {
  /** null adds a new product */
  product: AdminProduct | null;
  categories: CategoryOption[];
  takenSlugs: string[];
  onClose: () => void;
  onChanged: () => Promise<void>;
};

export function ProductEditor({ product, categories, takenSlugs, onClose, onChanged }: Props) {
  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? "");
  const [kind, setKind] = useState(product?.kind ?? "product");
  const [short, setShort] = useState(product?.short_description ?? "");
  const [details, setDetails] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price == null ? "" : String(Number(product.price)));
  const [availability, setAvailability] = useState(product?.availability ?? "in_stock");
  const [active, setActive] = useState(product?.is_active ?? true);
  const [featured, setFeatured] = useState(product?.is_featured ?? false);
  const [specs, setSpecs] = useState(() => (product ? [...product.product_specifications].sort(bySort).map((s) => `${s.spec_name}: ${s.spec_value}`).join("\n") : ""));
  const [error, setError] = useState("");

  const done = async (message: string) => {
    toast.success(message);
    await onChanged();
    onClose();
  };

  const save = useMutation({
    mutationFn: async (v: { price: number | null; specs: [string, string][] }) => {
      const fields = {
        name: name.trim(),
        category_id: categoryId,
        kind,
        short_description: short.trim() || null,
        description: details.trim() || null,
        price: v.price,
        availability,
        is_active: active,
        is_featured: featured,
      };
      let id = product?.id;
      if (id) {
        const { error: e } = await supabase.from("products").update(fields).eq("id", id);
        if (e) throw e;
        const { error: d } = await supabase.from("product_specifications").delete().eq("product_id", id);
        if (d) throw d;
      } else {
        const { data, error: e } = await supabase.from("products").insert({ ...fields, slug: uniqueSlug(fields.name, takenSlugs) }).select("id").single();
        if (e) throw e;
        id = data.id;
      }
      if (v.specs.length > 0) {
        const productId = id;
        const { error: e } = await supabase.from("product_specifications").insert(v.specs.map(([spec_name, spec_value], i) => ({ product_id: productId, spec_name, spec_value, sort_order: i })));
        if (e) throw e;
      }
    },
    onSuccess: () => done(product ? "Product saved" : "Product added"),
    onError: (e) => {
      console.error("[admin:product-save]", e);
      toast.error("Could not save the product. Please try again.");
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error: e } = await supabase.from("products").delete().eq("id", id);
      if (e) throw e;
    },
    onSuccess: () => done("Product deleted"),
    onError: (e) => {
      console.error("[admin:product-delete]", e);
      toast.error("Could not delete the product. Please try again.");
    },
  });

  const busy = save.isPending || remove.isPending;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parsePriceInput(price);
    const parsedSpecs = parseSpecs(specs);
    if (name.trim().length < 2) return setError("Enter the product name");
    if (!categoryId) return setError("Choose a category");
    if (!parsedPrice.ok) return setError(parsedPrice.error);
    if (!parsedSpecs.ok) return setError(parsedSpecs.error);
    setError("");
    save.mutate({ price: parsedPrice.value, specs: parsedSpecs.specs });
  };

  return (
    <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription>{product ? "Changes appear in the shop as soon as you save." : "The product appears in the shop as soon as you save, unless you switch off “Shown in the shop”."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className={`${label} flex flex-col gap-1 sm:col-span-2`}>
            Name
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={160} required />
          </label>
          <SelectField label="Category" value={categoryId} options={categories.map((c) => c.id)} format={(id) => categories.find((c) => c.id === id)?.label ?? id} onChange={setCategoryId} />
          <SelectField label="Type" value={kind} options={Object.keys(KINDS)} format={(k) => KINDS[k] ?? k} onChange={setKind} />
          <label className={`${label} flex flex-col gap-1`}>
            Price (RWF)
            <Input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Blank = price on request" />
          </label>
          <SelectField label="Availability" value={availability} options={Object.keys(AVAILABILITY)} format={(s) => AVAILABILITY[s] ?? s} onChange={setAvailability} />
          <label className={`${label} flex flex-col gap-1 sm:col-span-2`}>
            Short description (shown on product cards)
            <Input value={short} onChange={(e) => setShort(e.target.value)} maxLength={200} />
          </label>
          <label className={`${label} flex flex-col gap-1 sm:col-span-2`}>
            Full description
            <Textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={4} maxLength={4000} />
          </label>
          <label className={`${label} flex flex-col gap-1 sm:col-span-2`}>
            Specifications (one per line, written as Name: value)
            <Textarea value={specs} onChange={(e) => setSpecs(e.target.value)} rows={5} placeholder={"Processor: Intel Core i5\nMemory: 8 GB"} />
          </label>
          <div className="flex flex-wrap gap-x-6 gap-y-3 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm"><Switch checked={active} onCheckedChange={setActive} />Shown in the shop</label>
            <label className="flex items-center gap-2 text-sm"><Switch checked={featured} onCheckedChange={setFeatured} />Featured on the home page</label>
          </div>
          {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border-t pt-4 sm:col-span-2">
            <div>
              {product && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button type="button" disabled={busy} className="h-10 rounded-md px-3 text-sm font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50">Delete</button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {product.name}?</AlertDialogTitle>
                      <AlertDialogDescription>The product, its photos and specifications are removed from the shop for good. Past orders keep its name. To hide it instead, switch off “Shown in the shop”.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep product</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove.mutate(product.id)}>Delete product</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
            <button type="button" onClick={onClose} disabled={busy} className="h-10 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-muted disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={busy} className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">{save.isPending ? "Saving…" : product ? "Save changes" : "Add product"}</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
