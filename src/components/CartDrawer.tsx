"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { CART_ADDED_EVENT, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { OPEN_CART_EVENT } from "./Header";
import { CloseIcon, TruckIcon } from "./Icons";
import { CartLineItem } from "./CartLineItem";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const { items, subtotal, count } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener(CART_ADDED_EVENT, show);
    window.addEventListener(OPEN_CART_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, show);
      window.removeEventListener(OPEN_CART_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [open]);

  const remaining = site.shipping.freeOver - subtotal;
  const progress = Math.min(100, (subtotal / site.shipping.freeOver) * 100);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-night/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`absolute inset-y-0 right-0 flex w-[min(26rem,100vw)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out-soft ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <h2 className="font-display text-lg font-bold">
            Your cart {count > 0 && <span className="font-sans text-base font-medium text-muted">({count})</span>}
          </h2>
          <button ref={closeRef} type="button" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-mist" aria-label="Close cart" onClick={() => setOpen(false)}>
            <CloseIcon size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="font-display text-lg font-bold">Your cart is empty</p>
            <p className="text-sm text-muted">Find a watch you love. Delivery is free on orders over {formatPrice(site.shipping.freeOver)}.</p>
            <Link href="/shop" className="btn btn-primary mt-2">
              Shop watches
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 text-sm">
                <TruckIcon size={18} className="text-blue" />
                {remaining > 0 ? (
                  <span>
                    Add <strong>{formatPrice(remaining)}</strong> more for free delivery
                  </span>
                ) : (
                  <span className="font-semibold text-wa">You&apos;ve unlocked free delivery</span>
                )}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
                <div className="h-full rounded-full bg-blue transition-[width] duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((item) => (
                <CartLineItem key={item.slug} item={item} compact />
              ))}
            </ul>
            <div className="border-t border-line p-5">
              <div className="flex items-center justify-between text-base">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-display text-lg font-bold">{formatPrice(subtotal)}</span>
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
      </aside>
    </div>
  );
}
