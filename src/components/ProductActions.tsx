"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { Product } from "@/data/products";
import { cart } from "@/lib/cart";
import { itemOf, track } from "@/lib/analytics";
import { askAboutProduct, buyOnWhatsApp, waLink } from "@/lib/whatsapp";
import { QtyStepper } from "./CartLineItem";
import { BagIcon, ChatIcon, CheckIcon, WhatsAppIcon } from "./Icons";

export function ProductActions({ p }: { p: Product }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // analytics: someone looked at this watch
  useEffect(() => {
    track("view_item", { value: p.price, items: [itemOf(p)] });
  }, [p]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  if (!p.inStock) {
    return (
      <div className="space-y-3">
        <p className="rounded-xl bg-mist px-4 py-3 text-sm text-ink-soft">
          This watch is sold out right now. Message us and we&apos;ll let you know as soon as it&apos;s back.
        </p>
        <a
          href={waLink(`Hi Everon! Please tell me when the ${p.name} is back in stock.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-wa w-full"
        >
          <WhatsAppIcon size={20} /> Notify me on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div id="buy-box" className="space-y-3">
      <div className="flex gap-3">
        <QtyStepper value={qty} onChange={setQty} label="Quantity" />
        <button
          type="button"
          className={`btn flex-1 ${added ? "btn-wa" : "btn-primary"}`}
          onClick={() => {
            cart.add(p.slug, qty, "product_page");
            setAdded(true);
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={added ? "done" : "add"}
              className="inline-flex items-center gap-2"
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -18, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {added ? <CheckIcon size={20} /> : <BagIcon size={20} />} {added ? "Added to cart" : "Add to cart"}
            </m.span>
          </AnimatePresence>
        </button>
      </div>
      <button
        type="button"
        className="btn btn-dark w-full"
        onClick={() => {
          cart.ensure(p.slug, qty);
          router.push("/checkout");
        }}
      >
        Buy now: Cash on Delivery
      </button>
      <a href={buyOnWhatsApp(p, qty)} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">
        <WhatsAppIcon size={20} /> Order on WhatsApp
      </a>
      <a
        href={askAboutProduct(p)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-ink-soft hover:text-gold-deep"
      >
        <ChatIcon size={18} /> Have a question? Ask us about this watch
      </a>
    </div>
  );
}
