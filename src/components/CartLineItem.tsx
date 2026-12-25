"use client";

import Link from "next/link";
import * as m from "motion/react-m";
import { cart, MAX_QTY, type CartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { MinusIcon, PlusIcon, TrashIcon } from "./Icons";
import { Img } from "@/components/Img";

export function QtyStepper({ value, onChange, label, size = "md" }: { value: number; onChange: (n: number) => void; label: string; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-11";
  return (
    <div className={`inline-flex items-center rounded-full border-[1.5px] border-line ${h}`} role="group" aria-label={label}>
      <button type="button" className={`grid ${w} h-full place-items-center rounded-l-full hover:bg-mist disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <MinusIcon size={16} />
      </button>
      <span className="relative min-w-8 overflow-hidden text-center text-sm font-semibold tabular-nums" aria-live="polite">
        <m.span key={value} className="inline-block" initial={{ y: "-60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }}>
          {value}
        </m.span>
      </span>
      <button type="button" className={`grid ${w} h-full place-items-center rounded-r-full hover:bg-mist disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Increase quantity">
        <PlusIcon size={16} />
      </button>
    </div>
  );
}

export function CartLineItem({ item, compact = false }: { item: CartItem; compact?: boolean }) {
  const { product: p } = item;
  return (
    <m.li
      layout="position"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40, height: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: 0.3 } }}
      className="flex gap-4 overflow-hidden border-b border-line py-4 last:border-b-0"
    >
      <Link href={`/product/${p.slug}`} className={`shrink-0 overflow-hidden rounded-xl bg-cloud ${compact ? "h-20 w-20" : "h-24 w-24 sm:h-28 sm:w-28"}`}>
        <Img src={p.images[0]} alt={p.name} sizes="112px" className="h-full w-full object-contain" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/product/${p.slug}`} className="block truncate font-semibold hover:text-gold-deep">
              {p.name}
            </Link>
            <p className="text-sm text-muted">{p.colour}</p>
          </div>
          <p className="shrink-0 font-semibold">{formatPrice(item.lineTotal)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <QtyStepper size="sm" value={item.qty} onChange={(n) => cart.setQty(p.slug, n)} label={`Quantity of ${p.name}`} />
          <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-muted hover:bg-mist hover:text-sale" onClick={() => cart.remove(p.slug)}>
            <TrashIcon size={16} /> <span className={compact ? "sr-only" : ""}>Remove</span>
          </button>
        </div>
      </div>
    </m.li>
  );
}
