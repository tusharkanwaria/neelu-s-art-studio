import { describe, it, expect } from "vitest";
import { site, upiLink, whatsappLink } from "@/config/site";

describe("whatsappLink", () => {
  it("points at wa.me with the configured number", () => {
    expect(whatsappLink("Hi")).toBe(`https://wa.me/${site.whatsapp}?text=Hi`);
  });

  it("encodes spaces, line breaks, symbols and non-Latin text", () => {
    const url = whatsappLink("Hello & namaste\n₹45,000 — नमस्ते?");
    const text = new URL(url).searchParams.get("text");
    expect(text).toBe("Hello & namaste\n₹45,000 — नमस्ते?");
    expect(url).not.toContain(" ");
    expect(url).not.toContain("&namaste");
  });
});

describe("upiLink", () => {
  const parse = (link: string) => {
    expect(link.startsWith("upi://pay?")).toBe(true);
    return new URLSearchParams(link.slice("upi://pay?".length));
  };

  it("includes payee, name, amount and currency", () => {
    const p = parse(upiLink(45000, "Artwork: Sunrise"));
    expect(p.get("pa")).toBe(site.upiId);
    expect(p.get("pn")).toBe(site.artistName);
    expect(p.get("am")).toBe("45000");
    expect(p.get("cu")).toBe("INR");
    expect(p.get("tn")).toBe("Artwork: Sunrise");
  });

  it("cuts the note to 50 characters", () => {
    const p = parse(upiLink(100, "x".repeat(80)));
    expect(p.get("tn")).toHaveLength(50);
  });

  it("escapes characters that would break the query", () => {
    const link = upiLink(100, "A & B = C #1");
    expect(link).not.toContain(" & ");
    expect(link).not.toContain("#");
    expect(parse(link).get("tn")).toBe("A & B = C #1");
  });
});
