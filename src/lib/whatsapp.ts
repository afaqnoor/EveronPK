import { site } from "@/config/site";
import { formatPrice } from "./format";
import type { Product } from "@/data/products";

export function waLink(text?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

const productUrl = (p: Product) => `${site.url}/product/${p.slug}`;

export function askAboutProduct(p: Product) {
  return waLink(
    `Hi Everon! I have a question about the ${p.name} (${formatPrice(p.price)}).\n${productUrl(p)}`,
  );
}

export function buyOnWhatsApp(p: Product, qty = 1) {
  return waLink(
    `Hi Everon! I'd like to order:\n\n${p.name} × ${qty} = ${formatPrice(p.price * qty)}\n${productUrl(p)}\n\nPlease confirm availability and delivery to my city.`,
  );
}

export const generalEnquiry = () => waLink("Hi Everon! I'd like some help choosing a watch.");
