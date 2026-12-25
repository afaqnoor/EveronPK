import type { Metadata } from "next";
import { site } from "@/config/site";

/**
 * Title, description, canonical URL and link-preview tags for one page.
 * (A page's openGraph replaces the layout's entirely, so every page sets the full set.)
 */
export function pageMeta({
  title,
  description,
  path,
  image = "/og/everon.png",
  imageAlt,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${site.name}`;
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt ?? fullTitle, type: "image/png" }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, locale: "en_PK", title: fullTitle, description, url: path, images },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}
