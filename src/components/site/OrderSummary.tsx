import { useCart } from "@/lib/cart";
import { FALLBACK_IMAGE, formatRWF } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";
import { ProductImage } from "./ProductImage";

export function OrderSummary({ showItems = false, delivery }: { showItems?: boolean; delivery?: "delivery" | "pickup" }) {
  const { lines, subtotal } = useCart();
  const { findProduct } = useCatalog();
  return (
    <div className="rounded-xl border bg-card p-5">
      <h2 className="text-lg font-bold text-navy">Order summary</h2>
      {showItems && (
        <ul className="mt-4 divide-y">
          {lines.map((l) => {
            const p = findProduct(l.slug);
            if (!p) return null;
            return (
              <li key={l.slug} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm">
                <ProductImage image={p.images[0] ?? FALLBACK_IMAGE} alt="" className="rounded-md" />
                <div className="min-w-0"><div className="truncate font-medium">{p.name}</div><div className="text-muted-foreground">Qty {l.qty}</div></div>
                <div className="font-semibold">{p.price !== null ? formatRWF(p.price * l.qty) : "On request"}</div>
              </li>
            );
          })}
        </ul>
      )}
      <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-medium">{formatRWF(subtotal)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{delivery === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="text-right font-medium">{delivery === "pickup" ? "Free" : "Confirmed by our team"}</dd></div>
        <div className="flex justify-between border-t pt-3 text-base"><dt className="font-bold text-navy">Total</dt><dd className="font-bold text-navy">{formatRWF(subtotal)}</dd></div>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">Prices are indicative. IPAC confirms the final price, stock{delivery === "pickup" ? "" : " and any delivery fee"} before you pay.</p>
    </div>
  );
}
