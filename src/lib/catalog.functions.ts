import { createServerFn } from "@tanstack/react-start";
import { fetchCatalog } from "./catalog.server";

/** Public catalogue: categories, subcategories and active products. */
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => fetchCatalog());
