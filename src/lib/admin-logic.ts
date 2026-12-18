export type PriceInput = { ok: true; value: number | null } | { ok: false; error: string };

/** Staff type a price in RWF; blank means "price on request". Negative or non-numeric input is rejected. */
export function parsePriceInput(raw: string): PriceInput {
  const t = raw.replace(/[\s,]/g, "");
  if (t === "") return { ok: true, value: null };
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return { ok: false, error: "Enter a price in RWF, or leave it blank for price on request" };
  return { ok: true, value: Number(t) };
}

/** Web address part for a product, made from its name; a number is added when another product already uses it. */
export function uniqueSlug(name: string, taken: readonly string[]): string {
  const base = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "product";
  if (!taken.includes(base)) return base;
  let n = 2;
  while (taken.includes(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export type SpecsInput = { ok: true; specs: [string, string][] } | { ok: false; error: string };

/** Staff type one specification per line as "Name: value". Blank lines are ignored; a name may appear only once. */
export function parseSpecs(raw: string): SpecsInput {
  const specs: [string, string][] = [];
  const seen = new Set<string>();
  for (const line of raw.split("\n")) {
    if (line.trim() === "") continue;
    const at = line.indexOf(":");
    const name = at < 0 ? "" : line.slice(0, at).trim();
    const value = at < 0 ? "" : line.slice(at + 1).trim();
    if (!name || !value) return { ok: false, error: `Write each specification as "Name: value" (check "${line.trim()}")` };
    if (seen.has(name.toLowerCase())) return { ok: false, error: `"${name}" is listed twice` };
    seen.add(name.toLowerCase());
    specs.push([name, value]);
  }
  return { ok: true, specs };
}

const IN_PROGRESS = ["confirmed", "processing", "ready_for_pickup", "out_for_delivery"];

/** Overview numbers: new = pending, sales count completed orders only (cancelled and open orders are not sales). */
export function summarizeOrders(orders: readonly { status: string; total: number | string }[]) {
  let newOrders = 0;
  let inProgress = 0;
  let completedSales = 0;
  for (const o of orders) {
    if (o.status === "pending") newOrders += 1;
    else if (IN_PROGRESS.includes(o.status)) inProgress += 1;
    else if (o.status === "completed") completedSales += Number(o.total);
  }
  return { newOrders, inProgress, completedSales };
}
