import { describe, it, expect } from "vitest";
import { formatPrice, formatSize, statusLabel, SAMPLE_ARTWORKS, MEDIUMS } from "@/lib/artworks";

describe("formatPrice", () => {
  it("formats rupees with Indian digit grouping", () => {
    expect(formatPrice(45000)).toBe("₹45,000");
    expect(formatPrice(150000)).toBe("₹1,50,000");
    expect(formatPrice(12500000)).toBe("₹1,25,00,000");
  });

  it("shows small amounts without separators", () => {
    expect(formatPrice(999)).toBe("₹999");
  });

  it("asks for a price when none is set", () => {
    expect(formatPrice(null)).toBe("Price on request");
  });

  it("treats 0 as a real price, not 'on request'", () => {
    expect(formatPrice(0)).toBe("₹0");
  });
});

describe("formatSize", () => {
  it("builds cm and inch text from height and width", () => {
    expect(formatSize({ height_cm: 61, width_cm: 91, size: "" })).toBe("61 × 91 cm (24 × 35.8 in)");
  });

  it("rounds inches to one decimal", () => {
    expect(formatSize({ height_cm: 30, width_cm: 40, size: "" })).toBe("30 × 40 cm (11.8 × 15.7 in)");
  });

  it("accepts numeric strings coming back from the database", () => {
    const a = { height_cm: "50.8" as unknown as number, width_cm: "76.2" as unknown as number, size: "" };
    expect(formatSize(a)).toBe("50.8 × 76.2 cm (20 × 30 in)");
  });

  it("falls back to free-text size when a dimension is missing", () => {
    expect(formatSize({ height_cm: 61, width_cm: null, size: '24" × 36"' })).toBe('24" × 36"');
    expect(formatSize({ height_cm: 0, width_cm: 91, size: "Large" })).toBe("Large");
    expect(formatSize({ size: "A3" })).toBe("A3");
  });

  it("returns an empty string when nothing is known", () => {
    expect(formatSize({ height_cm: null, width_cm: null, size: "" })).toBe("");
  });
});

describe("static data", () => {
  it("has a label for every status", () => {
    expect(statusLabel).toEqual({ available: "Available", reserved: "Reserved", sold: "Sold" });
  });

  it("sample artworks have unique ids, known mediums and an image", () => {
    const ids = SAMPLE_ARTWORKS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of SAMPLE_ARTWORKS) {
      expect(MEDIUMS).toContain(a.medium);
      expect(a.image_url).toBeTruthy();
      expect(statusLabel[a.status]).toBeDefined();
    }
  });
});
