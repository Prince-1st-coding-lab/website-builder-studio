import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { FALLBACK_IMAGE, type Availability, type Category, type Product } from "./catalog";

const AVAILABILITY: Record<string, Availability> = {
  in_stock: "In stock",
  limited_stock: "Limited stock",
  on_order: "Available on order",
};

/** Read-only client for public catalogue data (RLS: active rows only). */
function publicClient() {
  // The VITE_ values are public and baked in at build time, so hosts without server env vars still work.
  const url = process.env["SUPABASE_URL"] ?? (import.meta.env["VITE_SUPABASE_URL"] as string | undefined);
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined);
  if (!url || !key) throw new Error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const bySort = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order;

export async function fetchCatalog(): Promise<Category[]> {
  const sb = publicClient();
  const [cats, prods] = await Promise.all([
    sb.from("categories").select("id,parent_id,slug,name,short_name,description,image_url,sort_order").eq("is_active", true).order("sort_order"),
    sb.from("products")
      .select("category_id,slug,name,short_description,description,price,availability,kind,is_featured,sort_order,product_images(image_url,sort_order),product_specifications(spec_name,spec_value,sort_order)")
      .eq("is_active", true)
      .order("sort_order"),
  ]);
  if (cats.error || prods.error) {
    console.error("[catalog]", cats.error ?? prods.error);
    throw new Error("Could not load the catalogue");
  }

  const productsByCategory = new Map<string, Product[]>();
  for (const p of prods.data) {
    if (!p.category_id) continue;
    const desc = p.short_description ?? "";
    const product: Product = {
      slug: p.slug,
      name: p.name,
      desc,
      details: p.description ?? desc,
      price: p.price === null ? null : Number(p.price),
      availability: AVAILABILITY[p.availability] ?? "Available on order",
      images: [...p.product_images].sort(bySort).map((i) => i.image_url),
      specs: [...p.product_specifications].sort(bySort).map((s): [string, string] => [s.spec_name, s.spec_value]),
      kind: p.kind === "service" ? "service" : "product",
      featured: p.is_featured,
    };
    const list = productsByCategory.get(p.category_id) ?? [];
    list.push(product);
    productsByCategory.set(p.category_id, list);
  }

  return cats.data
    .filter((c) => c.parent_id === null)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      short: c.short_name ?? c.name,
      desc: c.description ?? "",
      image: c.image_url ?? FALLBACK_IMAGE,
      subs: cats.data
        .filter((s) => s.parent_id === c.id)
        .map((s) => ({
          slug: s.slug,
          name: s.name,
          desc: s.description ?? "",
          image: s.image_url ?? FALLBACK_IMAGE,
          products: productsByCategory.get(s.id) ?? [],
        })),
    }));
}
