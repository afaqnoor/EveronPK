import { site } from "@/config/site";
import { faqs } from "@/data/faq";
import { categories, collections, liveCollections, products } from "@/data/products";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain-text summary of the store for AI assistants and answer engines
 * (ChatGPT, Perplexity, Gemini, Claude). Generated from the same data as the site,
 * so it always matches the live prices and policies.
 */
export function GET() {
  const u = (path: string) => `${site.url}${path}`;
  const lines = [
    `# ${site.name} (${site.domain})`,
    "",
    `> ${site.name} is a Pakistani lifestyle label selling modern watches for men and women, plus couple sets, priced from ${formatPrice(
      Math.min(...products.map((p) => p.price)),
    )}. Every order can be paid with Cash on Delivery anywhere in Pakistan, and orders are confirmed on WhatsApp.`,
    "",
    "## Key facts",
    `- Delivery: ${formatPrice(site.shipping.fee)} per order, free on orders of ${formatPrice(site.shipping.freeOver)} or more.`,
    `- Delivery time: ${site.shipping.majorCitiesDays} to major cities, ${site.shipping.days} elsewhere in Pakistan.`,
    `- Payment: ${site.payments.map((p) => p.label).join(", ")}.`,
    `- How to order: add to cart and check out (the order is sent to us on WhatsApp), or message us on WhatsApp directly.`,
    `- Customer service: WhatsApp ${site.whatsappDisplay} (open ${site.hours}), email ${site.email}.`,
    `- Gift box: every watch comes in an ${site.name} gift box.`,
    `- Damaged or wrong items: replaced free of charge if reported on WhatsApp within ${site.damaged.reportWithinHours} hours of delivery (${u("/policies/returns/")}). No change-of-mind returns.`,
    "",
    "## Collections",
    ...liveCollections.map((slug) => [slug, collections[slug]] as const).map(([slug, c]) => `- [${c.title}](${u(`/collections/${slug}/`)}): ${c.blurb}`),
    "",
    "## Products",
    ...products.map((p) => {
      const price = p.compareAt ? `${formatPrice(p.price)} (was ${formatPrice(p.compareAt)})` : formatPrice(p.price);
      return `- [${p.name}](${u(`/product/${p.slug}/`)}): ${price}. ${categories[p.category].title}, ${p.colour}. ${p.short} ${
        p.inStock ? "In stock." : "Currently sold out."
      }`;
    }),
    "",
    "## Frequently asked questions",
    ...faqs.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Pages",
    `- [Shop all watches](${u("/shop/")})`,
    `- [Our story](${u("/about/")})`,
    `- [FAQs](${u("/faq/")})`,
    `- [Contact](${u("/contact/")})`,
    `- [Delivery information](${u("/policies/shipping/")})`,
    `- [Privacy policy](${u("/policies/privacy/")})`,
    `- [Terms of service](${u("/policies/terms/")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
