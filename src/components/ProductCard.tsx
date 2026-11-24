import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { QuickAdd } from "./QuickAdd";

export function Price({ price, compareAt, size = "md" }: { price: number; compareAt?: number; size?: "md" | "lg" }) {
  const off = discountPercent(price, compareAt);
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 ${size === "lg" ? "gap-y-1" : ""}`}>
      <span className={`font-display font-bold ${size === "lg" ? "text-3xl" : "text-base"} ${off ? "text-sale" : "text-ink"}`}>
        {formatPrice(price)}
      </span>
      {off > 0 && (
        <>
          <span className={`text-muted line-through ${size === "lg" ? "text-lg" : "text-sm"}`}>
            <span className="sr-only">Was </span>
            {formatPrice(compareAt!)}
          </span>
          {size === "lg" && <span className="rounded-md bg-sale/10 px-2 py-0.5 text-sm font-bold text-sale">Save {off}%</span>}
        </>
      )}
    </div>
  );
}

export function Badges({ p }: { p: Product }) {
  const off = discountPercent(p.price, p.compareAt);
  const list: { label: string; cls: string }[] = [];
  if (!p.inStock) list.push({ label: "Sold out", cls: "bg-ink text-white" });
  if (off) list.push({ label: `−${off}%`, cls: "bg-sale text-white" });
  if (p.badges.includes("new")) list.push({ label: "New", cls: "bg-blue text-white" });
  if (p.badges.includes("bestseller")) list.push({ label: "Bestseller", cls: "bg-white text-ink shadow-sm" });
  if (!list.length) return null;
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
      {list.slice(0, 2).map((b) => (
        <span key={b.label} className={`rounded-md px-2 py-1 text-[0.6875rem] font-bold uppercase tracking-wide ${b.cls}`}>
          {b.label}
        </span>
      ))}
    </div>
  );
}

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-2xl bg-sand">
        <Badges p={p} />
        <Link href={`/product/${p.slug}`} className="block" tabIndex={-1} aria-hidden="true">
          <Image
            src={p.images[0]}
            alt=""
            width={600}
            height={600}
            priority={priority}
            className="aspect-square w-full object-contain transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]"
          />
        </Link>
        <QuickAdd slug={p.slug} name={p.name} disabled={!p.inStock} />
      </div>
      <div className="mt-3 flex flex-1 flex-col px-0.5">
        <h3 className="text-[0.9375rem] font-semibold leading-snug">
          <Link href={`/product/${p.slug}`} className="hover:text-blue">
            {p.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">{p.colour}</p>
        <div className="mt-1.5">
          <Price price={p.price} compareAt={p.compareAt} />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ items, priorityCount = 0 }: { items: Product[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p, i) => (
        <ProductCard key={p.slug} p={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
