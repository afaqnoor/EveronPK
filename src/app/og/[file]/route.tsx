import { site } from "@/config/site";
import { getProduct, products, showcase } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { renderShareImage, shareSubtitle } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

/**
 * Link-preview pictures (WhatsApp, Facebook, Instagram, X): /og/everon.png for the site and
 * /og/<product>.png for each watch. Real .png files so every host serves them correctly.
 */
export function generateStaticParams() {
  return [{ file: "everon.png" }, ...products.map((p) => ({ file: `${p.slug}.png` }))];
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.png$/, "");
  const p = getProduct(slug);
  if (!p) {
    return renderShareImage({
      eyebrow: `Watches from ${formatPrice(Math.min(...products.map((x) => x.price)))}`,
      title: `${site.tagline}.`,
      subtitle: shareSubtitle,
      image: showcase.share,
    });
  }
  return renderShareImage({
    eyebrow: p.colour,
    title: p.name,
    price: formatPrice(p.price),
    wasPrice: p.compareAt ? formatPrice(p.compareAt) : undefined,
    subtitle: shareSubtitle,
    image: p.images[0],
  });
}
