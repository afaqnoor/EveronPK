"use client";

import { useRef } from "react";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { HeartIcon } from "./Icons";

/** Heart toggle on product cards: saves the watch to the visitor's wishlist (this browser only). */
export function WishlistButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const saved = useWishlist().includes(slug);
  const icon = useRef<HTMLSpanElement>(null);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`}
      onClick={() => {
        wishlist.toggle(slug);
        if (!saved && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          icon.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(0.9)" }, { transform: "scale(1)" }], {
            duration: 450,
            easing: "ease-out",
          });
        }
      }}
      className={`grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow-[0_2px_10px_-2px_rgb(15_26_46/0.18)] backdrop-blur-sm sm:h-9 sm:w-9 transition-colors duration-300 hover:text-sale ${
        saved ? "text-sale" : "text-ink"
      } ${className}`}
    >
      <span ref={icon} className="grid place-items-center">
        <HeartIcon size={17} filled={saved} />
      </span>
    </button>
  );
}
