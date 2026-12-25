"use client";

import Link from "next/link";
import { getProduct } from "@/data/products";
import { useHydrated } from "@/lib/useHydrated";
import { useWishlist } from "@/lib/wishlist";
import { ProductGrid } from "@/components/ProductCard";
import { ArrowRight, HeartIcon } from "@/components/Icons";

export function WishlistView() {
  const hydrated = useHydrated();
  const items = useWishlist()
    .map((slug) => getProduct(slug))
    .filter((p) => p !== undefined);

  // the list lives in this browser, so there is nothing to show until the page has loaded
  if (!hydrated) return <div className="min-h-[40vh]" aria-busy="true" />;

  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-cream text-gold-deep">
          <HeartIcon size={28} />
        </span>
        <h2 className="display mt-5 text-2xl">Nothing saved yet</h2>
        <p className="mt-2 text-ink-soft">Tap the heart on any watch to keep it here for later.</p>
        <Link href="/shop" className="btn btn-primary group mt-7">
          Browse watches <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm text-muted" aria-live="polite">
        {items.length} saved {items.length === 1 ? "watch" : "watches"}
      </p>
      <ProductGrid items={items} />
    </>
  );
}
