import { productImage } from "./product-images";

export type Availability = "In stock" | "Limited stock" | "Available on order";
export type Product = {
  slug: string;
  name: string;
  desc: string;
  details: string;
  /** Price in RWF; null means price on request (services, business licences). */
  price: number | null;
  availability: Availability;
  /** Image URLs, primary first. */
  images: string[];
  specs: [string, string][];
  /** Services are quoted, not bought online. */
  kind: "product" | "service";
  featured: boolean;
};
export type Sub = { slug: string; name: string; desc: string; image: string; products: Product[] };
export type Category = { slug: string; name: string; short: string; desc: string; image: string; subs: Sub[] };
export type ProductEntry = Product & { category: Category; sub: Sub };

export type CatalogIndex = {
  catalog: Category[];
  allProducts: ProductEntry[];
  findProduct: (slug: string) => ProductEntry | undefined;
  findCategory: (slug: string) => Category | undefined;
};

/** Lookup helpers over the category tree loaded from the database. */
export function buildCatalogIndex(catalog: Category[]): CatalogIndex {
  const allProducts = catalog.flatMap((category) =>
    category.subs.flatMap((sub) => sub.products.map((p) => ({ ...p, category, sub }))),
  );
  const bySlug = new Map(allProducts.map((p) => [p.slug, p]));
  return {
    catalog,
    allProducts,
    findProduct: (slug) => bySlug.get(slug),
    findCategory: (slug) => catalog.find((c) => c.slug === slug),
  };
}

export const FALLBACK_IMAGE = productImage("laptop-probook");
export const formatRWF = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}`;
export { productImage };
