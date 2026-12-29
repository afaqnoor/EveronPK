import Link from "next/link";
import { ViewTransition } from "react";
import type { Product } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { site } from "@/config/site";
import { imageEntry } from "@/lib/images";
import { Img } from "./Img";
import { DropIcon } from "./Icons";
import { JsonLd } from "./JsonLd";
import { QuickAdd } from "./QuickAdd";
import { WishlistButton } from "./WishlistButton";

export function Price({ price, compareAt, size = "md" }: { price: number; compareAt?: number; size?: "md" | "lg" }) {
  const off = discountPercent(price, compareAt);
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 ${size === "lg" ? "gap-y-1" : ""}`}>
      <span className={`font-display font-extrabold text-ink ${size === "lg" ? "text-3xl" : "text-[1.0625rem]"}`}>{formatPrice(price)}</span>
      {off > 0 && (
        <>
          <span className={`text-muted line-through ${size === "lg" ? "text-lg" : "text-[0.8125rem]"}`}>
            <span className="sr-only">Was </span>
            {formatPrice(compareAt!)}
          </span>
          {size === "lg" && <span className="rounded-full bg-sale/10 px-2.5 py-0.5 text-sm font-bold text-sale">Save {off}%</span>}
        </>
      )}
    </div>
  );
}

/** One label per product, most important first: sold out, sale, new, best seller. */
export function Badges({ p }: { p: Product }) {
  const off = discountPercent(p.price, p.compareAt);
  const b = !p.inStock
    ? { label: "Sold out", cls: "bg-ink" }
    : off
      ? { label: "Sale", cls: "bg-sale" }
      : p.badges.includes("new")
        ? { label: "New", cls: "bg-navy" }
        : p.badges.includes("bestseller")
          ? { label: "Best Seller", cls: "bg-navy" }
          : null;
  if (!b) return null;
  return (
    <span
      className={`pointer-events-none absolute left-2 top-2 z-10 rounded-full px-2 py-[0.3125rem] text-[0.6875rem] font-bold leading-none text-white sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:py-1.5 sm:text-xs ${b.cls}`}
    >
      {b.label}
    </span>
  );
}

/** Blue "Water resistant" pill, on product cards and the product page. */
export function WaterBadge({ size = "sm", className = "" }: { size?: "sm" | "md"; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#e7f1fb] font-semibold text-[#155a9c] ring-1 ring-[#155a9c]/15 ${
        size === "md" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[0.6875rem] sm:text-xs"
      } ${className}`}
    >
      <DropIcon size={size === "md" ? 16 : 13} strokeWidth={2.2} className="shrink-0" />
      Water resistant
    </span>
  );
}

/** Gives the product photo a shared name so it can morph between the grid and the product page. */
export function Morph({ slug, children }: { slug?: string; children: React.ReactNode }) {
  if (!slug) return <>{children}</>;
  return (
    <ViewTransition name={`product-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

/** Matches the product grid: 2 columns on phones, 3 on tablets, 4 on desktop. */
const cardSizes = "(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw";

export function ProductCard({ p, priority = false, morph = true }: { p: Product; priority?: boolean; morph?: boolean }) {
  // a studio shot on white blends into the panel; any other photo is shown as a photo, in the same spot
  const onWhite = imageEntry(p.images[0]).white;
  return (
    <article
      data-reveal
      data-item={p.slug}
      data-item-name={p.name}
      data-item-price={p.price}
      data-item-category={p.category}
      className="group relative flex h-full flex-col rounded-2xl border border-line bg-white p-2 shadow-[0_1px_2px_rgb(15_26_46/0.04),0_14px_34px_-26px_rgb(15_26_46/0.35)] transition-[box-shadow,translate] duration-500 ease-out-soft hover:-translate-y-1 hover:shadow-[0_1px_2px_rgb(15_26_46/0.04),0_24px_44px_-24px_rgb(15_26_46/0.38)] sm:p-3"
    >
      {/* the photo sits inside a soft grey panel, clear of the label and heart in its top corners */}
      <div className="relative isolate overflow-hidden rounded-xl bg-mist">
        <Badges p={p} />
        <WishlistButton slug={p.slug} name={p.name} className="absolute right-1.5 top-1.5 z-10 sm:right-2 sm:top-2" />
        <Link href={`/product/${p.slug}`} className="block" tabIndex={-1} aria-hidden="true">
          <Morph slug={morph ? p.slug : undefined}>
            <div className="relative aspect-square">
              {/* studio photos on white: brightened to pure white, which "multiply" turns into the panel colour.
                  Other photos (a watch on a cushion, say) sit in the same spot as a rounded picture. */}
              <div
                className={`absolute inset-x-[8%] bottom-[5%] top-[14%] ${onWhite ? "mix-blend-multiply" : "overflow-hidden rounded-lg shadow-[0_10px_24px_-18px_rgb(15_26_46/0.6)] transition-opacity duration-700 ease-out-soft"} ${
                  !onWhite && p.images[1] ? "group-hover:opacity-0" : ""
                }`}
              >
                <Img
                  src={p.images[0]}
                  alt=""
                  sizes={cardSizes}
                  priority={priority}
                  className={`h-full w-full transition-[opacity,transform] duration-700 ease-out-soft group-hover:scale-[1.05] ${
                    onWhite ? "object-contain brightness-[1.05] contrast-[1.03]" : "object-cover"
                  } ${onWhite && p.images[1] ? "group-hover:opacity-0" : ""}`}
                />
              </div>
              {p.images[1] && (
                <Img
                  src={p.images[1]}
                  alt=""
                  sizes={cardSizes}
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition-[opacity,transform] duration-700 ease-out-soft group-hover:scale-100 group-hover:opacity-100"
                />
              )}
            </div>
          </Morph>
        </Link>
      </div>
      <div className="flex flex-1 flex-col px-1 pb-0.5 pt-3 sm:px-1.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-5 sm:text-[0.9375rem] sm:leading-[1.375rem]">
          <Link href={`/product/${p.slug}`} className="link-line">
            {p.name}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted">{p.colour}</p>
        {p.waterResistant && <WaterBadge className="mt-1.5 self-start" />}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <Price price={p.price} compareAt={p.compareAt} />
          <QuickAdd slug={p.slug} name={p.name} disabled={!p.inStock} />
        </div>
      </div>
    </article>
  );
}

/** Product grid: 2 columns on phones, then `cols` (3 on tablets and 4 on desktop by default). */
export function ProductGrid({
  items,
  priorityCount = 0,
  noMorph = [],
  cols = "md:grid-cols-3 lg:grid-cols-4",
}: {
  items: Product[];
  priorityCount?: number;
  noMorph?: string[];
  cols?: string;
}) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-5 ${cols}`}>
      {items.map((p, i) => (
        <ProductCard key={p.slug} p={p} priority={i < priorityCount} morph={!noMorph.includes(p.slug)} />
      ))}
    </div>
  );
}

/** Product list structured data for collection pages. */
export function ItemListLd({ items }: { items: Product[] }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${site.url}/product/${p.slug}/`,
          name: p.name,
        })),
      }}
    />
  );
}
