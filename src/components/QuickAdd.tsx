"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cart } from "@/lib/cart";
import { CartIcon, CheckIcon } from "./Icons";

/** Round navy "add to cart" button on product cards; shows a tick for a moment after adding. */
export function QuickAdd({ slug, name, disabled, className = "" }: { slug: string; name: string; disabled?: boolean; className?: string }) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  if (disabled) return null;
  return (
    <button
      type="button"
      onClick={() => {
        cart.add(slug, 1, "product_card");
        setAdded(true);
      }}
      aria-label={`Add ${name} to cart`}
      className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full sm:h-10 sm:w-10 text-white shadow-[0_8px_18px_-8px_rgb(10_21_39/0.7)] transition-[background-color,transform] duration-300 ease-out-soft hover:-translate-y-0.5 active:scale-95 ${
        added ? "bg-wa" : "bg-navy hover:bg-navy-2"
      } ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={added ? "done" : "add"}
          className="grid place-items-center"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {added ? <CheckIcon size={18} /> : <CartIcon size={18} />}
        </m.span>
      </AnimatePresence>
    </button>
  );
}
