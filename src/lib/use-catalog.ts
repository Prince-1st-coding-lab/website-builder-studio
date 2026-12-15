import { queryOptions } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useMemo } from "react";
import { buildCatalogIndex } from "./catalog";
import { getCatalog } from "./catalog.functions";

export const catalogQueryOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 60_000,
});

const rootApi = getRouteApi("__root__");

/** Catalogue loaded once by the root route; use in any component. */
export function useCatalog() {
  const data = rootApi.useLoaderData();
  return useMemo(() => buildCatalogIndex(data), [data]);
}
