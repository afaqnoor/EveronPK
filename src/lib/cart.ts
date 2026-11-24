"use client";

import { useSyncExternalStore } from "react";
import { getProduct, type Product } from "@/data/products";
import { site } from "@/config/site";

export type CartLine = { slug: string; qty: number };
export type CartItem = CartLine & { product: Product; lineTotal: number };

const KEY = "everon-cart-v1";
const MAX_QTY = 10;
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
let syncing = false;
const listeners = new Set<() => void>();

function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    return parsed.filter((l) => getProduct(l.slug) && Number.isInteger(l.qty) && l.qty > 0);
  } catch {
    return EMPTY;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  lines = read();
  if (!syncing) {
    syncing = true;
    // keep several open tabs in step
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      lines = read();
      emit();
    });
  }
}

/** Fired after an add so the cart drawer can open. */
export const CART_ADDED_EVENT = "everon:cart-added";

function emit() {
  listeners.forEach((l) => l());
}

function save(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: cart still works for this visit */
  }
  emit();
}

function subscribe(cb: () => void) {
  load();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function snapshot() {
  load();
  return lines;
}

export const cart = {
  add(slug: string, qty = 1) {
    load();
    const existing = lines.find((l) => l.slug === slug);
    save(
      existing
        ? lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...lines, { slug, qty: Math.min(MAX_QTY, qty) }],
    );
    window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug } }));
  },
  setQty(slug: string, qty: number) {
    load();
    if (qty <= 0) return cart.remove(slug);
    save(lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));
  },
  remove(slug: string) {
    load();
    save(lines.filter((l) => l.slug !== slug));
  },
  clear() {
    save([]);
  },
};

export function useCartLines() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

export function summarise(cartLines: CartLine[]) {
  const items: CartItem[] = [];
  for (const l of cartLines) {
    const product = getProduct(l.slug);
    if (product) items.push({ ...l, product, lineTotal: product.price * l.qty });
  }
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  const delivery = subtotal === 0 || subtotal >= site.shipping.freeOver ? 0 : site.shipping.fee;
  return { items, count, subtotal, delivery, total: subtotal + delivery };
}

export function useCart() {
  return summarise(useCartLines());
}

export { MAX_QTY };
