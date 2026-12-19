import { describe, expect, it } from "vitest";
import { checkPhoto, photoStoragePath, photoUrl, parsePriceInput, parseSpecs, summarizeOrders, uniqueSlug } from "@/lib/admin-logic";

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

describe("uniqueSlug", () => {
  it("makes an address from the name and numbers duplicates", () => {
    expect(uniqueSlug("HP ProBook 450 G10", [])).toBe("hp-probook-450-g10");
    expect(uniqueSlug("HP ProBook 450 G10", ["hp-probook-450-g10", "hp-probook-450-g10-2"])).toBe("hp-probook-450-g10-3");
  });
});

describe("parseSpecs", () => {
  it("reads one specification per line and skips blank lines", () => {
    expect(parseSpecs("Processor: Intel Core i5\n\nPorts: USB-C: 2")).toEqual({ ok: true, specs: [["Processor", "Intel Core i5"], ["Ports", "USB-C: 2"]] });
  });
  it("rejects lines without a value and repeated names", () => {
    expect(parseSpecs("Processor").ok).toBe(false);
    expect(parseSpecs("RAM: 8 GB\nram: 16 GB").ok).toBe(false);
  });
});

describe("summarizeOrders", () => {
  it("counts new and in-progress orders and adds up completed sales only", () => {
    const orders = [
      { status: "pending", total: 100 },
      { status: "confirmed", total: 200 },
      { status: "out_for_delivery", total: 300 },
      { status: "completed", total: "1500.50" },
      { status: "completed", total: 500 },
      { status: "cancelled", total: 900 },
    ];
    expect(summarizeOrders(orders)).toEqual({ newOrders: 1, inProgress: 2, completedSales: 2000.5 });
  });
});

describe("product photos", () => {
  const jpg = { type: "image/jpeg", size: 2_000_000, name: "laptop.jpg" };
  it("accepts JPG, PNG and WebP pictures up to 10 MB", () => {
    expect(checkPhoto(jpg, 0)).toBeNull();
    expect(checkPhoto({ ...jpg, type: "image/png" }, 5)).toBeNull();
  });
  it("rejects other files, pictures over 10 MB and a seventh photo", () => {
    expect(checkPhoto({ ...jpg, type: "application/pdf" }, 0)).toMatch(/not a JPG/);
    expect(checkPhoto({ ...jpg, size: 10 * 1024 * 1024 + 1 }, 0)).toMatch(/larger than 10 MB/);
    expect(checkPhoto(jpg, 6)).toMatch(/up to 6 photos/);
  });
  it("only treats uploaded photos as removable from storage", () => {
    const path = "11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222.webp";
    expect(photoStoragePath(photoUrl(path))).toBe(path);
    expect(photoStoragePath("/images/products/hdd.webp")).toBeNull();
    expect(photoStoragePath("/api/public/photos/../secret.webp")).toBeNull();
  });
});
