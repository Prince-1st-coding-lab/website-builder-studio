export type CartLine = { slug: string; qty: number };
export const MAX_QTY = 99;

export function addLine(lines: CartLine[], slug: string, qty = 1): CartLine[] {
  const found = lines.find((l) => l.slug === slug);
  if (found) return setQty(lines, slug, found.qty + qty);
  return [...lines, { slug, qty: Math.min(Math.max(1, qty), MAX_QTY) }];
}

export function setQty(lines: CartLine[], slug: string, qty: number): CartLine[] {
  if (qty <= 0) return lines.filter((l) => l.slug !== slug);
  return lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(qty, MAX_QTY) } : l));
}

/** Sum of price × quantity; lines without a known price are ignored. */
export function subtotal(lines: CartLine[], priceOf: (slug: string) => number | null | undefined): number {
  return lines.reduce((sum, l) => sum + (priceOf(l.slug) ?? 0) * l.qty, 0);
}

export const itemCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
