"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/data/products";
import { cart } from "@/lib/cart";
import { askAboutProduct, buyOnWhatsApp, waLink } from "@/lib/whatsapp";
import { QtyStepper } from "./CartLineItem";
import { BagIcon, ChatIcon, WhatsAppIcon } from "./Icons";

export function ProductActions({ p }: { p: Product }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);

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
    <div className="space-y-3">
      <div className="flex gap-3">
        <QtyStepper value={qty} onChange={setQty} label="Quantity" />
        <button type="button" className="btn btn-primary flex-1" onClick={() => cart.add(p.slug, qty)}>
          <BagIcon size={20} /> Add to cart
        </button>
      </div>
      <button
        type="button"
        className="btn btn-dark w-full"
        onClick={() => {
          cart.add(p.slug, qty);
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
        className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-ink-soft hover:text-blue"
      >
        <ChatIcon size={18} /> Have a question? Ask us about this watch
      </a>
    </div>
  );
}
