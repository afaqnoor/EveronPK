"use client";

import { useMemo } from "react";
import { getProduct } from "@/data/products";
import { track } from "./analytics";
import { addLine, ensureLine, NO_LINES, parseCartLines, removeLine, setLineQty, summarise, type CartLine } from "./cart-lines";
import { createLocalStore, useLocalStore } from "./local-store";

export { MAX_QTY, summarise, type CartItem, type CartLine, type CartSummary } from "./cart-lines";

/** The cart, kept in this browser (see cart-lines.ts for the rules). */
const store = createLocalStore<CartLine[]>("everon-cart-v1", parseCartLines, NO_LINES);

/** Fired after an add, so the cart drawer can slide open. */
export const CART_ADDED_EVENT = "everon:cart-added";
/** Fired by the header's cart button. */
export const OPEN_CART_EVENT = "everon:open-cart";

export const openCart = () => window.dispatchEvent(new Event(OPEN_CART_EVENT));

export const cart = {
  /** Adds a watch (on top of any already in the cart) and opens the cart drawer. */
  add(slug: string, qty = 1) {
    const before = store.get();
    const next = addLine(before, slug, qty);
    if (next === before) return;
    store.set(next);
    window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug } }));
    const p = getProduct(slug);
    const added = (next.find((l) => l.slug === slug)?.qty ?? 0) - (before.find((l) => l.slug === slug)?.qty ?? 0);
    if (p && added > 0) track("add_to_cart", { value: p.price * added, items: [{ id: p.slug, name: p.name, price: p.price, quantity: added }] });
  },
  /** "Buy now": at least `qty` of this watch in the cart, without doubling one already there. */
  ensure(slug: string, qty = 1) {
    store.set(ensureLine(store.get(), slug, qty));
  },
  setQty(slug: string, qty: number) {
    store.set(setLineQty(store.get(), slug, qty));
  },
  remove(slug: string) {
    store.set(removeLine(store.get(), slug));
  },
  clear() {
    store.set(NO_LINES);
  },
};

export function useCartLines() {
  return useLocalStore(store);
}

export function useCart() {
  const lines = useCartLines();
  return useMemo(() => summarise(lines), [lines]);
}
