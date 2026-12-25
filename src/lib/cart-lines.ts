import { getProduct, type Product } from "@/data/products";
import { site } from "@/config/site";

/**
 * The rules of the cart, as plain functions with no React or browser code, so they can be tested
 * on their own (tests/cart-lines.test.ts). `src/lib/cart.ts` keeps the lines in the browser and
 * calls these to change them. Every function returns a new array and never edits the one passed in.
 */

export type CartLine = { slug: string; qty: number };
export type CartItem = CartLine & { product: Product; lineTotal: number };
export type CartSummary = { items: CartItem[]; count: number; subtotal: number; delivery: number; total: number };

/** Most of one watch a single order can hold (bigger orders go through WhatsApp). */
export const MAX_QTY = 10;
export const NO_LINES: CartLine[] = [];

/** A whole number from 1 to MAX_QTY, or 0 if `n` isn't a usable quantity. */
export function clampQty(n: unknown): number {
  if (typeof n !== "number" || !Number.isFinite(n)) return 0;
  const whole = Math.floor(n);
  return whole < 1 ? 0 : Math.min(MAX_QTY, whole);
}

/**
 * Turns whatever was saved in the browser (possibly from an older version of the site, edited by hand,
 * or corrupt) into valid lines: unknown or removed watches are dropped, quantities are clamped, and
 * repeated watches are merged. One bad entry no longer empties the whole cart.
 */
export function parseCartLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return NO_LINES;
  const lines: CartLine[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const { slug, qty } = entry as { slug?: unknown; qty?: unknown };
    if (typeof slug !== "string" || !getProduct(slug)) continue;
    const n = clampQty(qty);
    if (!n) continue;
    const same = lines.find((l) => l.slug === slug);
    if (same) same.qty = Math.min(MAX_QTY, same.qty + n);
    else lines.push({ slug, qty: n });
  }
  return lines.length ? lines : NO_LINES;
}

/** Adds `qty` of a watch (on top of any already in the cart). Unknown watches and bad quantities change nothing. */
export function addLine(lines: CartLine[], slug: string, qty = 1): CartLine[] {
  const n = clampQty(qty);
  if (!n || !getProduct(slug)) return lines;
  return lines.some((l) => l.slug === slug)
    ? lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, l.qty + n) } : l))
    : [...lines, { slug, qty: n }];
}

/**
 * "Buy now": makes sure the cart holds at least `qty` of a watch without adding on top of what is
 * already there, so pressing it for a watch already in the cart doesn't silently double the order.
 */
export function ensureLine(lines: CartLine[], slug: string, qty = 1): CartLine[] {
  const n = clampQty(qty);
  const existing = lines.find((l) => l.slug === slug);
  if (!existing) return addLine(lines, slug, n);
  return !n || existing.qty >= n ? lines : setLineQty(lines, slug, n);
}

/** Sets a watch's quantity (capped at MAX_QTY); 0 or less removes it. Not a number: no change. */
export function setLineQty(lines: CartLine[], slug: string, qty: number): CartLine[] {
  if (typeof qty !== "number" || Number.isNaN(qty) || !lines.some((l) => l.slug === slug)) return lines;
  if (qty < 1) return removeLine(lines, slug);
  const n = clampQty(qty);
  return lines.map((l) => (l.slug === slug ? { ...l, qty: n } : l));
}

export function removeLine(lines: CartLine[], slug: string): CartLine[] {
  return lines.some((l) => l.slug === slug) ? lines.filter((l) => l.slug !== slug) : lines;
}

/** Delivery charge for a subtotal: free at or above the threshold (and for an empty cart). */
export function deliveryFor(subtotal: number) {
  return subtotal === 0 || subtotal >= site.shipping.freeOver ? 0 : site.shipping.fee;
}

/** Prices every line from the catalogue (never from what was saved) and adds up the order. */
export function summarise(lines: CartLine[]): CartSummary {
  const items: CartItem[] = [];
  for (const l of lines) {
    const product = getProduct(l.slug);
    if (product) items.push({ ...l, product, lineTotal: product.price * l.qty });
  }
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  const delivery = deliveryFor(subtotal);
  return { items, count, subtotal, delivery, total: subtotal + delivery };
}
