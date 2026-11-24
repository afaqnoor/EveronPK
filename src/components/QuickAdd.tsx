"use client";

import { cart } from "@/lib/cart";
import { BagIcon } from "./Icons";

export function QuickAdd({ slug, name, disabled }: { slug: string; name: string; disabled?: boolean }) {
  if (disabled) return null;
  return (
    <button
      type="button"
      onClick={() => cart.add(slug)}
      aria-label={`Add ${name} to cart`}
      className="absolute bottom-3 right-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-md transition-all hover:bg-blue hover:text-white lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100"
    >
      <BagIcon size={20} />
    </button>
  );
}
