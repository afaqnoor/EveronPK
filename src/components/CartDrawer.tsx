"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { site } from "@/config/site";
import { CART_ADDED_EVENT, OPEN_CART_EVENT, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useScrollLock } from "@/lib/scroll-lock";
import { useDialog } from "@/lib/useDialog";
import { itemOf, track } from "@/lib/analytics";
import { BagIcon, CheckIcon, CloseIcon, TruckIcon } from "./Icons";
import { CartLineItem } from "./CartLineItem";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const { items, subtotal, count } = useCart();
  const panel = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(CART_ADDED_EVENT, show);
    window.addEventListener(OPEN_CART_EVENT, show);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, show);
      window.removeEventListener(OPEN_CART_EVENT, show);
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);
  useScrollLock(open);
  useDialog(panel, open, close, closeRef);

  // analytics: the cart was looked at
  useEffect(() => {
    if (open) track("view_cart", { value: subtotal, items: items.map((i) => itemOf(i.product, i.qty)), area: "cart_drawer" });
    // only when it opens, not on every change inside it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const remaining = site.shipping.freeOver - subtotal;
  const progress = Math.min(100, (subtotal / site.shipping.freeOver) * 100);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" data-lenis-prevent>
          <m.div
            className="absolute inset-0 bg-night/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={close}
          />
          <m.aside
            ref={panel}
            data-area="cart_drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            className="absolute inset-y-0 right-0 flex w-[min(27rem,100vw)] flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <h2 className="font-display text-lg font-bold">
                Your cart {count > 0 && <span className="font-sans text-base font-medium text-muted">({count})</span>}
              </h2>
              <button ref={closeRef} type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-mist" aria-label="Close cart" onClick={close}>
                <CloseIcon size={22} />
              </button>
            </div>

            {items.length === 0 ? (
              <m.div
                className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-cream text-gold-deep">
                  <BagIcon size={28} />
                </span>
                <p className="font-display text-lg font-bold">Your cart is empty</p>
                <p className="text-sm text-muted">Find a watch you love. Delivery is free on orders of {formatPrice(site.shipping.freeOver)} or more.</p>
                <Link href="/shop" className="btn btn-primary mt-2">
                  Shop watches
                </Link>
              </m.div>
            ) : (
              <>
                <div className="border-b border-line px-5 py-3.5">
                  <p className="flex items-center gap-2 text-sm">
                    {remaining > 0 ? (
                      <>
                        <TruckIcon size={18} className="text-gold-deep" />
                        <span>
                          Add <strong>{formatPrice(remaining)}</strong> more for free delivery
                        </span>
                      </>
                    ) : (
                      <>
                        <m.span
                          initial={{ scale: 0, rotate: -90 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 18 }}
                          className="grid h-5 w-5 place-items-center rounded-full bg-wa text-white"
                        >
                          <CheckIcon size={13} />
                        </m.span>
                        <span className="font-semibold text-wa">You&apos;ve unlocked free delivery</span>
                      </>
                    )}
                  </p>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-mist">
                    <m.div
                      className={`h-full rounded-full ${remaining > 0 ? "bg-linear-to-r from-gold-light to-gold" : "bg-wa"}`}
                      initial={false}
                      animate={{ width: `${progress}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 22 }}
                    />
                  </div>
                </div>
                <ul className="flex-1 overflow-y-auto px-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <CartLineItem key={item.slug} item={item} compact />
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-line p-5">
                  <div className="flex items-center justify-between text-base">
                    <span className="text-ink-soft">Subtotal</span>
                    <m.span key={subtotal} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} className="font-display text-lg font-bold">
                      {formatPrice(subtotal)}
                    </m.span>
                  </div>
                  <p className="mt-1 text-xs text-muted">Delivery calculated at checkout. Cash on Delivery available.</p>
                  <div className="mt-4 grid gap-2">
                    <Link href="/checkout" className="btn btn-primary w-full">
                      Checkout
                    </Link>
                    <Link href="/cart" className="btn btn-outline w-full">
                      View cart
                    </Link>
                  </div>
                </div>
              </>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
