import { z } from "zod";

export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
    phone: z.string().trim().regex(/^(\+?250|0)?7\d{8}$/, "Enter a valid Rwandan phone number, e.g. 078 123 4567"),
    method: z.enum(["delivery", "pickup"]),
    address: z.string().trim().max(200, "Address is too long"),
    notes: z.string().trim().max(500, "Notes are too long"),
  })
  .refine((d) => d.method === "pickup" || d.address.length >= 5, { path: ["address"], message: "Enter a delivery address" });

export type CheckoutForm = z.infer<typeof checkoutSchema>;
