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
      // Works she has not described yet have no medium.
      if (a.medium) expect(MEDIUMS).toContain(a.medium);
      expect(a.image_url).toBeTruthy();
      expect(statusLabel[a.status]).toBeDefined();
    }
  });
});

import { CATALOGUE, imgSrcSet, isCatalogue } from "@/lib/artworks";

describe("her bundled works", () => {
  it("are all marked as catalogue works, with unique titles, and large photos have a small copy", () => {
    expect(CATALOGUE).toHaveLength(53);
    const titles = CATALOGUE.map((a) => a.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
    for (const a of CATALOGUE) {
      expect(isCatalogue(a.id)).toBe(true);
      expect(a.image_w).toBeGreaterThan(0);
      expect(a.image_h).toBeGreaterThan(0);
      if (Math.max(a.image_w!, a.image_h!) > 1100) expect(a.image_sm_url).toBeTruthy();
      // Sizes only where she gave them; never half a size.
      expect(a.height_cm == null).toBe(a.width_cm == null);
      expect(a.price).toBeNull();
      expect(a.title.length).toBeLessThanOrEqual(120);
      expect((a.description ?? "").length).toBeLessThanOrEqual(1000);
    }
  });

  it("keeps the works the film and old links rely on", () => {
    for (const t of ["Head in Red", "Threads", "Fifty-Four Faces"]) expect(CATALOGUE.some((a) => a.title === t)).toBe(true);
    for (const id of ["work-threads", "work-faces-54", "work-crowd", "work-six-faces", "work-head-red", "work-head-white", "work-head-ochre"])
      expect(CATALOGUE.some((a) => a.id === id)).toBe(true);
  });

  it("names A3 paper alongside the measurements", () => {
    expect(formatSize({ height_cm: 42, width_cm: 29.7, size: "A3" })).toBe("42 × 29.7 cm (16.5 × 11.7 in), A3");
  });

  it("converts her inch sizes to centimetres", () => {
    const sixFaces = CATALOGUE.find((a) => a.id === "work-six-faces")!;
    expect(sixFaces.height_cm).toBe(121.9);
    expect(sixFaces.width_cm).toBe(61);
  });
});

describe("imgSrcSet", () => {
  it("offers the small copy and the full photo with their real widths", () => {
    expect(imgSrcSet({ image_url: "big.jpg", image_sm_url: "sm.jpg", image_w: 1200, image_h: 1600 })).toBe("sm.jpg 750w, big.jpg 1200w");
  });

  it("is left out when there is no small copy or the photo is already small", () => {
    expect(imgSrcSet({ image_url: "big.jpg", image_sm_url: null, image_w: 1200, image_h: 1600 })).toBeUndefined();
    expect(imgSrcSet({ image_url: "big.jpg", image_sm_url: "sm.jpg", image_w: 800, image_h: 900 })).toBeUndefined();
    expect(imgSrcSet({ image_url: "big.jpg", image_sm_url: "sm.jpg", image_w: 770, image_h: 1080 })).toBeUndefined();
  });
});
