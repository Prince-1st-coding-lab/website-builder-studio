import { describe, expect, it } from "vitest";
import { addLine, itemCount, setQty, subtotal } from "@/lib/cart-logic";

describe("cart", () => {
  it("adding the same product twice increases its quantity", () => {
    expect(addLine(addLine([], "a"), "a")).toEqual([{ slug: "a", qty: 2 }]);
  });
  it("setting quantity to zero removes the item", () => {
    expect(setQty([{ slug: "a", qty: 3 }], "a", 0)).toEqual([]);
  });
  it("subtotal is price times quantity and skips price-on-request items", () => {
    const prices: Record<string, number | null> = { a: 1000, b: null };
    const lines = [{ slug: "a", qty: 3 }, { slug: "b", qty: 2 }];
    expect(subtotal(lines, (s) => prices[s])).toBe(3000);
    expect(itemCount(lines)).toBe(5);
  });
});

import { checkoutSchema } from "@/lib/checkout";
describe("checkout form", () => {
  const base = { name: "Jean Uwase", phone: "0781234567", method: "pickup" as const, address: "", notes: "" };
  it("pickup does not need an address", () => expect(checkoutSchema.safeParse(base).success).toBe(true));
  it("delivery needs an address", () => expect(checkoutSchema.safeParse({ ...base, method: "delivery" }).success).toBe(false));
  it("rejects a non-Rwandan phone number", () => expect(checkoutSchema.safeParse({ ...base, phone: "12345" }).success).toBe(false));
});
