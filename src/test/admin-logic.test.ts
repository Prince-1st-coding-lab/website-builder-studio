import { describe, expect, it } from "vitest";
import { parsePriceInput } from "@/lib/admin-logic";

describe("parsePriceInput", () => {
  it("treats a blank price as price on request", () => {
    expect(parsePriceInput("  ")).toEqual({ ok: true, value: null });
  });
  it("accepts RWF amounts with commas or spaces", () => {
    expect(parsePriceInput("1,200,000")).toEqual({ ok: true, value: 1200000 });
    expect(parsePriceInput("850 000")).toEqual({ ok: true, value: 850000 });
  });
  it("rejects negative and non-numeric prices", () => {
    expect(parsePriceInput("-5").ok).toBe(false);
    expect(parsePriceInput("abc").ok).toBe(false);
  });
});
