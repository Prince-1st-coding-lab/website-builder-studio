import { z } from "zod";
import { MAX_QTY } from "./cart-logic";
import { checkoutSchema } from "./checkout";

/** What the checkout sends to the server. Prices are never sent: the database looks them up. */
export const orderInputSchema = z.object({
  customer: checkoutSchema,
  items: z
    .array(z.object({ slug: z.string().trim().min(1).max(120), qty: z.number().int().min(1).max(MAX_QTY) }))
    .min(1, "Your cart is empty")
    .max(50),
});
export type OrderInput = z.infer<typeof orderInputSchema>;

export const ORDER_STATUSES = ["pending", "confirmed", "processing", "ready_for_pickup", "out_for_delivery", "completed", "cancelled"] as const;
export const PAYMENT_STATUSES = ["pending", "paid", "refunded"] as const;
export const INQUIRY_STATUSES = ["new", "reviewing", "quoted", "accepted", "closed", "spam"] as const;
export const statusLabel = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ");
