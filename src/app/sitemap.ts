import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { liveCollections, products } from "@/data/products";
import { absoluteImageUrl } from "@/lib/images";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly", images?: string[]) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
    ...(images ? { images: images.map(absoluteImageUrl) } : {}),
  });
  return [
    page("/", 1, "daily"),
    page("/shop/", 0.9, "daily"),
    ...liveCollections.map((c) => page(`/collections/${c}/`, 0.8, "daily")),
    ...products.map((p) => page(`/product/${p.slug}/`, 0.8, "weekly", p.images)),
    page("/about/", 0.5, "monthly"),
    page("/faq/", 0.6, "monthly"),
    page("/contact/", 0.5, "monthly"),
    ...["shipping", "returns", "privacy", "terms"].map((p) => page(`/policies/${p}/`, 0.3, "monthly")),
  ];
}
