import manifest from "@/data/image-manifest.json";
import { site } from "@/config/site";

/**
 * Responsive images built by scripts/build-images.mjs from the sources in assets/images.
 * An image is referred to by its key: its path inside assets/images without the extension,
 * e.g. "products/meridian-1".
 */
export type ImageKey = keyof typeof manifest;
export type ImageFormat = "avif" | "webp";

/** `white`: a studio shot on a white background (see onWhite in build-images.mjs). */
type Entry = { w: number; h: number; hash: string; widths: number[]; alpha: boolean; white: boolean };

export function imageEntry(key: string): Entry {
  const entry = (manifest as Record<string, Entry>)[key];
  if (!entry) throw new Error(`Unknown image "${key}". Add it to assets/images and run \`npm run images\`.`);
  return entry;
}

/** URL of one generated size. Without a width, the largest one. */
export function imageUrl(key: string, width?: number, format: ImageFormat = "webp") {
  const e = imageEntry(key);
  const w = width ? (e.widths.find((x) => x >= width) ?? e.widths.at(-1)!) : e.widths.at(-1)!;
  return `/img/${key}.${e.hash}-${w}.${format}`;
}

export function imageSrcSet(key: string, format: ImageFormat) {
  const e = imageEntry(key);
  return e.widths.map((w) => `/img/${key}.${e.hash}-${w}.${format} ${w}w`).join(", ");
}

/** Full URL of the largest WebP, for structured data, the sitemap and llms.txt. */
export const absoluteImageUrl = (key: string) => `${site.url}${imageUrl(key)}`;
