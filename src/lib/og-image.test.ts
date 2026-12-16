import { describe, expect, it } from "vitest";
import { defaultOgImageMeta, imageMimeType, ogImageMeta } from "@/lib/og-image";

const byKey = (tags: { property?: string; name?: string; content: string }[]) =>
  Object.fromEntries(tags.map((t) => [t.property ?? t.name, t.content]));

describe("og image meta", () => {
  it("maps file extensions to MIME types", () => {
    expect(imageMimeType("https://x.in/uploads/products/a-1440.webp")).toBe("image/webp");
    expect(imageMimeType("/a.JPG?v=2")).toBe("image/jpeg");
    expect(imageMimeType("/a.png#x")).toBe("image/png");
    expect(imageMimeType("/no-extension")).toBeUndefined();
  });

  it("describes an uploaded WebP photo as WebP, with no logo size or alt", () => {
    const tags = byKey(ogImageMeta("/uploads/products/ring-1440.webp", "Ring Box Hamper"));
    expect(tags["og:image"]).toMatch(/\/uploads\/products\/ring-1440\.webp$/);
    expect(tags["og:image:type"]).toBe("image/webp");
    expect(tags["og:image:alt"]).toBe("Ring Box Hamper");
    expect(tags["og:image:width"]).toBeUndefined();
    expect(tags["og:image:height"]).toBeUndefined();
    expect(tags["twitter:image"]).toBe(tags["og:image"]);
  });

  it("falls back to the logo card with its real size when there is no photo", () => {
    expect(ogImageMeta("", "Anything")).toEqual(defaultOgImageMeta());
    const tags = byKey(defaultOgImageMeta());
    expect(tags["og:image:type"]).toBe("image/jpeg");
    expect(tags["og:image:width"]).toBe("1080");
  });
});
