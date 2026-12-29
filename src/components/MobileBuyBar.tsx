"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { Product } from "@/data/products";
import { cart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { BagIcon } from "./Icons";
import { Img } from "@/components/Img";

/**
 * Phones only: once the main "Add to cart" buttons scroll out of view, a slim bar
 * slides up so the visitor can buy without scrolling back.
 */
export function MobileBuyBar({ p }: { p: Product }) {
  const [show, setShow] = useState(false);

  // A scroll check rather than an IntersectionObserver: a fast fling (or the browser restoring
  // the scroll position) can jump straight past the buttons without ever "crossing" them.
  useEffect(() => {
    const target = document.getElementById("buy-box");
    if (!target || !p.inStock) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      setShow(target.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [p.inStock]);

  // lets the floating WhatsApp button move up out of the way (see globals.css)
  useEffect(() => {
    document.body.toggleAttribute("data-buybar", show);
    return () => document.body.removeAttribute("data-buybar");
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <m.div
          data-area="buy_bar"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-20px_rgb(11_17_36/0.4)] backdrop-blur-xl lg:hidden"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 360, damping: 36 }}
        >
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-cloud">
              <Img src={p.images[0]} alt="" sizes="48px" className="h-full w-full object-contain" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{p.name}</span>
              <span className={`block text-sm font-bold ${p.compareAt ? "text-sale" : ""}`}>{formatPrice(p.price)}</span>
            </span>
            <button type="button" className="btn btn-primary min-h-11 px-5" aria-label={`Add ${p.name} to cart`} onClick={() => cart.add(p.slug, 1, "buy_bar")}>
              <BagIcon size={18} /> Add
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
