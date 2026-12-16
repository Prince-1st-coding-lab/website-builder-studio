export type PriceInput = { ok: true; value: number | null } | { ok: false; error: string };

/** Staff type a price in RWF; blank means "price on request". Negative or non-numeric input is rejected. */
export function parsePriceInput(raw: string): PriceInput {
  const t = raw.replace(/[\s,]/g, "");
  if (t === "") return { ok: true, value: null };
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return { ok: false, error: "Enter a price in RWF, or leave it blank for price on request" };
  return { ok: true, value: Number(t) };
}
