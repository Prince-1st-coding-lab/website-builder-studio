import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { addLine, itemCount, setQty, subtotal, type CartLine } from "./cart-logic";
import { useCatalog } from "./use-catalog";

const KEY = "ipac-cart-v1";

type CartCtx = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (slug: string, qty?: number) => void;
  update: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const { findProduct } = useCatalog();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setLines(parsed.filter((l): l is CartLine => typeof l?.slug === "string" && typeof l?.qty === "number" && !!findProduct(l.slug)));
      }
    } catch {
      /* ignore corrupted cart */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const value = useMemo<CartCtx>(() => ({
    lines,
    ready,
    count: itemCount(lines),
    subtotal: subtotal(lines, (s) => findProduct(s)?.price),
    add: (slug, qty = 1) => setLines((l) => addLine(l, slug, qty)),
    update: (slug, qty) => setLines((l) => setQty(l, slug, qty)),
    remove: (slug) => setLines((l) => setQty(l, slug, 0)),
    clear: () => setLines([]),
  }), [lines, ready, findProduct]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
