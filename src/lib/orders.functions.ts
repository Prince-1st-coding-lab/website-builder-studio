import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { orderInputSchema } from "./orders";

const resultSchema = z.object({ order_number: z.string(), total: z.coerce.number() });
const GENERIC = "We could not save your order. Please try again or contact us on WhatsApp.";

/** Saves a guest order. The database function re-validates everything and prices items itself. */
export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderInputSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const c = data.customer;
    const { data: res, error } = await supabaseAdmin.rpc("place_order", {
      p_customer_name: c.name,
      p_customer_phone: c.phone,
      p_delivery_method: c.method,
      p_delivery_address: c.method === "delivery" ? c.address : "",
      p_delivery_note: c.notes,
      p_items: data.items.map((i) => ({ slug: i.slug, quantity: i.qty })),
    });
    if (error) {
      console.error("[place_order]", error);
      // P0001 = our own validation messages, which are safe to show.
      return { ok: false as const, error: error.code === "P0001" ? error.message : GENERIC };
    }
    const parsed = resultSchema.safeParse(res);
    if (!parsed.success) return { ok: false as const, error: GENERIC };
    return { ok: true as const, orderNumber: parsed.data.order_number, total: parsed.data.total };
  });
