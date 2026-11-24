"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/data/products";
import { ProductGrid } from "./ProductCard";
import { CloseIcon } from "./Icons";

type Sort = "featured" | "newest" | "price-asc" | "price-desc";
type PriceBand = "all" | "under-3000" | "3000-4000" | "over-4000";

const bands: { id: PriceBand; label: string; test: (n: number) => boolean }[] = [
  { id: "all", label: "Any price", test: () => true },
  { id: "under-3000", label: "Under Rs 3,000", test: (n) => n < 3000 },
  { id: "3000-4000", label: "Rs 3,000 – 4,000", test: (n) => n >= 3000 && n <= 4000 },
  { id: "over-4000", label: "Over Rs 4,000", test: (n) => n > 4000 },
];

const catLabels: Record<"all" | Category, string> = { all: "All", men: "Men", women: "Women", couple: "Couple sets" };

function score(p: Product) {
  return (p.badges.includes("bestseller") ? 4 : 0) + (p.badges.includes("new") ? 2 : 0) + (p.inStock ? 1 : -10);
}

export function ShopBrowser({ items, showCategories = false }: { items: Product[]; showCategories?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = (params.get("q") ?? "").trim();
  const initialCat = params.get("category");

  const [cat, setCat] = useState<"all" | Category>(
    initialCat === "men" || initialCat === "women" || initialCat === "couple" ? initialCat : "all",
  );
  const [sort, setSort] = useState<Sort>("featured");
  const [band, setBand] = useState<PriceBand>("all");
  const [saleOnly, setSaleOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);

  const results = useMemo(() => {
    const term = q.toLowerCase();
    const test = bands.find((b) => b.id === band)!.test;
    const list = items.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        test(p.price) &&
        (!saleOnly || p.compareAt !== undefined) &&
        (!inStockOnly || p.inStock) &&
        (!term || `${p.name} ${p.colour} ${p.category} ${p.short} ${p.description}`.toLowerCase().includes(term)),
    );
    const sorted = [...list];
    if (sort === "featured") sorted.sort((a, b) => score(b) - score(a));
    if (sort === "newest") sorted.sort((a, b) => b.addedOn.localeCompare(a.addedOn));
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [items, cat, band, saleOnly, inStockOnly, sort, q]);

  const filtersActive = band !== "all" || saleOnly || inStockOnly || (showCategories && cat !== "all");
  const reset = () => {
    setBand("all");
    setSaleOnly(false);
    setInStockOnly(false);
    setCat("all");
  };

  const chip = (active: boolean) =>
    `inline-flex h-10 items-center rounded-full border-[1.5px] px-4 text-sm font-medium transition-colors ${
      active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
    }`;

  return (
    <div>
      {q && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <p className="text-lg">
            Results for <strong>“{q}”</strong>
          </p>
          <button
            type="button"
            onClick={() => router.replace(pathname, { scroll: false })}
            className="inline-flex h-9 items-center gap-1 rounded-full bg-mist px-3 text-sm font-medium hover:bg-line"
          >
            <CloseIcon size={14} /> Clear search
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 border-b border-line pb-6">
        {showCategories && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
            {(Object.keys(catLabels) as ("all" | Category)[]).map((c) => (
              <button key={c} type="button" className={chip(cat === c)} aria-pressed={cat === c} onClick={() => setCat(c)}>
                {catLabels[c]}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          <label className="sr-only" htmlFor="price-band">
            Price
          </label>
          <select id="price-band" value={band} onChange={(e) => setBand(e.target.value as PriceBand)} className="field !min-h-10 w-auto !rounded-full !py-0 pr-9 text-sm">
            {bands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
          <button type="button" className={chip(saleOnly)} aria-pressed={saleOnly} onClick={() => setSaleOnly((v) => !v)}>
            On sale
          </button>
          <button type="button" className={chip(inStockOnly)} aria-pressed={inStockOnly} onClick={() => setInStockOnly((v) => !v)}>
            In stock
          </button>
          {filtersActive && (
            <button type="button" onClick={reset} className="text-sm font-semibold text-blue hover:underline">
              Clear filters
            </button>
          )}
          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-muted">
              Sort
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !min-h-10 w-auto !rounded-full !py-0 pr-9 text-sm">
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>
      </div>

      <p className="my-6 text-sm text-muted" aria-live="polite">
        {results.length} {results.length === 1 ? "watch" : "watches"}
      </p>

      {results.length ? (
        <ProductGrid items={results} priorityCount={4} />
      ) : (
        <div className="rounded-2xl border border-dashed border-line py-16 text-center">
          <p className="font-display text-lg font-bold">No watches match these filters</p>
          <p className="mt-1 text-sm text-muted">Try removing a filter, or ask us on WhatsApp. We may have it in stock.</p>
          <button type="button" onClick={() => { reset(); if (q) router.replace(pathname, { scroll: false }); }} className="btn btn-outline mt-5">
            Show all watches
          </button>
        </div>
      )}
    </div>
  );
}
