"use client";

import { getProduct } from "@/data/products";
import { createLocalStore, useLocalStore } from "./local-store";
import { itemOf, track } from "./analytics";

/**
 * Wishlist ("saved watches"): the product slugs a visitor hearted, newest first, kept in this browser
 * only (no account needed) and shared between open tabs.
 */
const NONE: string[] = [];

/** Keeps only watches still in the catalogue, once each. */
export function parseSavedSlugs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return NONE;
  const slugs = [...new Set(raw.filter((s): s is string => typeof s === "string" && Boolean(getProduct(s))))];
  return slugs.length ? slugs : NONE;
}

const store = createLocalStore<string[]>("everon-wishlist-v1", parseSavedSlugs, NONE);

export const wishlist = {
  toggle(slug: string) {
    const slugs = store.get();
    const p = getProduct(slug);
    if (slugs.includes(slug)) {
      store.set(slugs.filter((s) => s !== slug));
      if (p) track("remove_from_wishlist", { value: p.price, items: [itemOf(p)] });
    } else if (p) {
      store.set([slug, ...slugs]);
      track("add_to_wishlist", { value: p.price, items: [itemOf(p)] });
    }
  },
  remove(slug: string) {
    const slugs = store.get();
    if (slugs.includes(slug)) store.set(slugs.filter((s) => s !== slug));
  },
};

/** The saved product slugs, newest first (empty on the server and before hydration). */
export function useWishlist() {
  return useLocalStore(store);
}
