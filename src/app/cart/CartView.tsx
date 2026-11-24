"use client";

import Link from "next/link";
import { site } from "@/config/site";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import { waLink } from "@/lib/whatsapp";
import { CartLineItem } from "@/components/CartLineItem";
import { ArrowRight, WhatsAppIcon } from "@/components/Icons";

export function CartView() {
  const hydrated = useHydrated();
  const { items, subtotal, delivery, total, count } = useCart();

  if (!hydrated) {
    return <div className="h-64 animate-pulse rounded-2xl bg-mist" aria-label="Loading cart" />;
  }

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line py-20 text-center">
        <p className="font-display text-xl font-bold">Your cart is empty</p>
        <p className="mt-2 text-muted">Looks like you haven&apos;t picked a watch yet.</p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Shop watches <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  const waText =
    "Hi Everon! I'd like to order:\n\n" +
    items.map((i) => `• ${i.product.name} × ${i.qty} = ${formatPrice(i.lineTotal)}`).join("\n") +
    `\n\nSubtotal: ${formatPrice(subtotal)}`;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <div>
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <CartLineItem key={item.slug} item={item} />
          ))}
        </ul>
        <Link href="/shop" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue hover:underline">
          ← Continue shopping
        </Link>
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-mist p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-bold">Order summary</h2>
        <dl className="mt-5 space-y-3 text-[0.9375rem]">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal ({count} item{count === 1 ? "" : "s"})</dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Delivery</dt>
            <dd className="font-medium">{delivery === 0 ? <span className="text-wa">Free</span> : formatPrice(delivery)}</dd>
          </div>
          {delivery > 0 && (
            <p className="text-xs text-muted">Free delivery on orders over {formatPrice(site.shipping.freeOver)}.</p>
          )}
          <div className="flex justify-between border-t border-line pt-3 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-display text-xl font-bold">{formatPrice(total)}</dd>
          </div>
        </dl>
        <Link href="/checkout" className="btn btn-primary mt-6 w-full">
          Checkout <ArrowRight size={18} />
        </Link>
        <a href={waLink(waText)} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-3 w-full">
          <WhatsAppIcon size={20} /> Order on WhatsApp instead
        </a>
        <p className="mt-4 text-center text-xs text-muted">Cash on Delivery · Bank transfer · JazzCash · Easypaisa</p>
      </aside>
    </div>
  );
}
