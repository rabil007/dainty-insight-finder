import { siteUrl } from "@/lib/site";

/**
 * Share-preview (Open Graph / Twitter) image tags.
 *
 * TanStack Start merges head meta by property, child route winning, so any
 * og:image:* tag left in the root route leaks onto pages with their own image.
 * Root therefore sets none of the detail tags; each page spreads one of these.
 */

const DEFAULT_IMAGE_PATH = "/og-image.jpg";

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export function imageMimeType(url: string): string | undefined {
  const path = url.split(/[?#]/)[0] ?? "";
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  return MIME_BY_EXTENSION[ext];
}

export function absoluteImageUrl(image: string | undefined | null): string {
  if (!image?.trim()) return siteUrl(DEFAULT_IMAGE_PATH);
  if (/^https?:\/\//i.test(image)) return image;
  return siteUrl(image);
}

/** Tags for the site-wide square logo card. */
export function defaultOgImageMeta() {
  const url = siteUrl(DEFAULT_IMAGE_PATH);
  return [
    { property: "og:image", content: url },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1080" },
    { property: "og:image:height", content: "1080" },
    { property: "og:image:alt", content: "DaintyHand logo" },
    { name: "twitter:image", content: url },
  ];
}

/** Tags for a page's own photo (product, blog cover). Size is unknown, so it is left out. */
export function ogImageMeta(image: string | undefined | null, alt: string) {
  const url = absoluteImageUrl(image);
  if (url === siteUrl(DEFAULT_IMAGE_PATH)) return defaultOgImageMeta();
  const type = imageMimeType(url);
  return [
    { property: "og:image", content: url },
    ...(type ? [{ property: "og:image:type", content: type }] : []),
    { property: "og:image:alt", content: alt },
    { name: "twitter:image", content: url },
    { name: "twitter:image:alt", content: alt },
  ];
}
