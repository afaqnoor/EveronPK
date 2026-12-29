"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useDragControls } from "motion/react";
import * as m from "motion/react-m";
import type { Category, Product } from "@/data/products";
import { EASE_OUT_SOFT, onRadioGroupKeys } from "@/lib/motion";
import { useScrollLock } from "@/lib/scroll-lock";
import { useDialog } from "@/lib/useDialog";
import { useHydrated } from "@/lib/useHydrated";
import { hasSearchTerms, searchProducts } from "@/lib/search";
import { track } from "@/lib/analytics";
import { ProductCard } from "./ProductCard";
import { CheckIcon, ChevronDown, CloseIcon, DropIcon, FilterIcon } from "./Icons";

type Sort = "featured" | "newest" | "price-asc" | "price-desc";
type PriceBand = "all" | "under-2000" | "2000-3000" | "over-3000";
type Cat = "all" | Category;
type Option<T extends string> = { id: T; label: string };


const bands: (Option<PriceBand> & { test: (n: number) => boolean })[] = [
  { id: "all", label: "Any price", test: () => true },
  { id: "under-2000", label: "Under Rs 2,000", test: (n) => n < 2000 },
  { id: "2000-3000", label: "Rs 2,000 – 3,000", test: (n) => n >= 2000 && n <= 3000 },
  { id: "over-3000", label: "Over Rs 3,000", test: (n) => n > 3000 },
];

const sorts: Option<Sort>[] = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

const cats: Option<Cat>[] = [
  { id: "all", label: "All" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "couple", label: "Couple sets" },
];

function score(p: Product) {
  return (p.badges.includes("bestseller") ? 4 : 0) + (p.badges.includes("new") ? 2 : 0) + (p.inStock ? 1 : -10);
}

type UrlParams = { q: string; category: string | null };

/**
 * Reads ?q= and ?category= from the URL. Kept in its own tiny component (inside Suspense) so the
 * product grid itself is pre-rendered into the static HTML instead of waiting for JavaScript.
 */
function UrlParamsReader({ onChange }: { onChange: (p: UrlParams) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    onChange({ q: (params.get("q") ?? "").trim(), category: params.get("category") });
  }, [params, onChange]);
  return null;
}

const isCategory = (c: string | null): c is Category => c === "men" || c === "women" || c === "couple";

export function ShopBrowser({ items, showCategories = false }: { items: Product[]; showCategories?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat>("all");
  const onUrlParams = useCallback((p: UrlParams) => {
    setQ(p.q);
    if (isCategory(p.category)) setCat(p.category);
  }, []);
  const [sort, setSort] = useState<Sort>("featured");
  const [band, setBand] = useState<PriceBand>("all");
  const [saleOnly, setSaleOnly] = useState(false);
  // the "On sale" filter only shows when something in this list is on sale
  const anyOnSale = items.some((p) => p.compareAt !== undefined);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [waterOnly, setWaterOnly] = useState(false);
  // the "Water resistant" filter only shows when something in this list is
  const anyWater = items.some((p) => p.waterResistant);
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const results = useMemo(() => {
    const searching = hasSearchTerms(q);
    const test = bands.find((b) => b.id === band)!.test;
    // with a search, the best matches come first (see lib/search.ts)
    const list = (searching ? searchProducts(items, q) : items).filter(
      (p) => (cat === "all" || p.category === cat) && test(p.price) && (!saleOnly || p.compareAt !== undefined) && (!inStockOnly || p.inStock) && (!waterOnly || p.waterResistant),
    );
    const sorted = [...list];
    if (sort === "featured" && !searching) sorted.sort((a, b) => score(b) - score(a));
    if (sort === "newest") sorted.sort((a, b) => b.addedOn.localeCompare(a.addedOn));
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [items, cat, band, saleOnly, inStockOnly, waterOnly, sort, q]);

  // analytics: which filters and sort orders people use (not the starting values)
  const lastFilters = useRef<string | null>(null);
  useEffect(() => {
    const now = JSON.stringify({ cat, band, saleOnly, inStockOnly, waterOnly });
    if (lastFilters.current !== null && lastFilters.current !== now) {
      track("filter", { category: cat, price: band, on_sale: saleOnly, in_stock: inStockOnly, water_resistant: waterOnly, results: results.length });
    }
    lastFilters.current = now;
  }, [cat, band, saleOnly, inStockOnly, waterOnly, results.length]);
  const lastSort = useRef(sort);
  useEffect(() => {
    if (lastSort.current !== sort) track("sort", { sort });
    lastSort.current = sort;
  }, [sort]);
  // a search arriving from the header (?q=) is counted there; count how many it found here
  useEffect(() => {
    if (q) track("search", { search_term: q.toLowerCase().slice(0, 60), results: results.length, area: "shop_page" });
    // once per search, not on every filter change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // filters counted on the phone "Filter & sort" button (the category has its own row above it)
  const activeCount = Number(band !== "all") + Number(saleOnly) + Number(inStockOnly) + Number(waterOnly) + Number(sort !== "featured");
  const filtersActive = band !== "all" || saleOnly || inStockOnly || waterOnly || (showCategories && cat !== "all");
  const reset = () => {
    setBand("all");
    setSaleOnly(false);
    setInStockOnly(false);
    setWaterOnly(false);
    setCat("all");
  };
  const count = `${results.length} ${results.length === 1 ? "watch" : "watches"}`;

  return (
    <div>
      <Suspense fallback={null}>
        <UrlParamsReader onChange={onUrlParams} />
      </Suspense>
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

      <div className="flex flex-col gap-4 border-b border-line pb-5 md:pb-6">
        {showCategories && <Segmented label="Category" options={cats} value={cat} onChange={setCat} />}

        {/* phones: one button opens the filter sheet */}
        <div className="flex items-center justify-between gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            className="inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-line bg-white pl-4 pr-4 text-sm font-semibold transition-[border-color,scale] duration-300 hover:border-ink-soft/40 active:scale-[0.97]"
          >
            <FilterIcon size={17} />
            Filter &amp; sort
            {activeCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-navy px-1.5 text-[0.6875rem] font-bold text-white">{activeCount}</span>
            )}
          </button>
          <p className="text-sm text-muted" aria-live="polite">
            {count}
          </p>
        </div>

        {/* tablets and up: dropdowns and toggles in one row */}
        <div className="hidden flex-wrap items-center gap-2.5 md:flex">
          <Dropdown label="Price" options={bands} value={band} onChange={setBand} />
          {anyOnSale && (
            <button type="button" className="chip min-h-11" aria-pressed={saleOnly} onClick={() => setSaleOnly((v) => !v)}>
              {saleOnly && <CheckIcon size={15} />}
              On sale
            </button>
          )}
          <button type="button" className="chip min-h-11" aria-pressed={inStockOnly} onClick={() => setInStockOnly((v) => !v)}>
            {inStockOnly && <CheckIcon size={15} />}
            In stock
          </button>
          {anyWater && (
            <button type="button" className="chip min-h-11" aria-pressed={waterOnly} onClick={() => setWaterOnly((v) => !v)}>
              {waterOnly ? <CheckIcon size={15} /> : <DropIcon size={15} />}
              Water resistant
            </button>
          )}
          <AnimatePresence>
            {filtersActive && (
              <m.button
                type="button"
                onClick={reset}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                className="ml-1 text-sm font-semibold text-gold-deep underline-offset-4 hover:underline"
              >
                Clear filters
              </m.button>
            )}
          </AnimatePresence>
          <div className="ml-auto flex items-center gap-4">
            <p className="text-sm text-muted" aria-live="polite">
              {count}
            </p>
            <Dropdown label="Sort" options={sorts} value={sort} onChange={setSort} align="right" />
          </div>
        </div>
      </div>

      <h2 className="sr-only">Watches</h2>

      {results.length ? (
        <m.div layout className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:mt-8 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p, i) => (
              <m.div
                key={p.slug}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                transition={{ type: "spring", stiffness: 300, damping: 32 }}
              >
                <ProductCard p={p} priority={i < 4} />
              </m.div>
            ))}
          </AnimatePresence>
        </m.div>
      ) : (
        <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-3xl border border-dashed border-line px-5 py-14 text-center md:mt-8">
          <p className="font-display text-lg font-bold">No watches match these filters</p>
          <p className="mt-1 text-sm text-muted">Try removing a filter, or ask us on WhatsApp. We may have it in stock.</p>
          <button
            type="button"
            onClick={() => {
              reset();
              if (q) router.replace(pathname, { scroll: false });
            }}
            className="btn btn-outline mt-5"
          >
            Show all watches
          </button>
        </m.div>
      )}

      <FilterSheet open={sheetOpen} onClose={closeSheet} count={results.length}>
        {showCategories && (
          <SheetGroup title="Category">
            {cats.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={cat === c.id} tabIndex={cat === c.id ? 0 : -1} className="chip" onClick={() => setCat(c.id)}>
                {c.label}
              </button>
            ))}
          </SheetGroup>
        )}
        <SheetGroup title="Price">
          {bands.map((b) => (
            <button key={b.id} type="button" role="radio" aria-checked={band === b.id} tabIndex={band === b.id ? 0 : -1} className="chip" onClick={() => setBand(b.id)}>
              {b.label}
            </button>
          ))}
        </SheetGroup>
        <SheetGroup title="Show only" role="group">
          {anyOnSale && (
            <button type="button" aria-pressed={saleOnly} className="chip" onClick={() => setSaleOnly((v) => !v)}>
              {saleOnly && <CheckIcon size={15} />}
              On sale
            </button>
          )}
          <button type="button" aria-pressed={inStockOnly} className="chip" onClick={() => setInStockOnly((v) => !v)}>
            {inStockOnly && <CheckIcon size={15} />}
            In stock
          </button>
          {anyWater && (
            <button type="button" aria-pressed={waterOnly} className="chip" onClick={() => setWaterOnly((v) => !v)}>
              {waterOnly ? <CheckIcon size={15} /> : <DropIcon size={15} />}
              Water resistant
            </button>
          )}
        </SheetGroup>
        <SheetGroup title="Sort by">
          {sorts.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={sort === s.id} tabIndex={sort === s.id ? 0 : -1} className="chip" onClick={() => setSort(s.id)}>
              {s.label}
            </button>
          ))}
        </SheetGroup>
        <div className="sticky bottom-0 -mx-5 mt-2 flex gap-3 border-t border-line bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          <button
            type="button"
            className="btn btn-outline px-5"
            disabled={!filtersActive && sort === "featured"}
            onClick={() => {
              reset();
              setSort("featured");
            }}
          >
            Clear all
          </button>
          <button type="button" className="btn btn-primary flex-1" onClick={closeSheet}>
            Show {count}
          </button>
        </div>
      </FilterSheet>
    </div>
  );
}

/** Pill row where one option is chosen; a white "thumb" slides to the chosen one. Scrolls sideways if it runs out of room. */
function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
      <div role="radiogroup" aria-label={label} onKeyDown={onRadioGroupKeys} className="inline-flex gap-1 rounded-full bg-cloud p-1">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(o.id)}
              className={`relative h-9 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors duration-300 ${on ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {on && (
                <m.span
                  layoutId={`seg-${id}`}
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgb(15_26_46/0.08),0_6px_16px_-8px_rgb(15_26_46/0.35)]"
                />
              )}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * A custom select: a pill showing "Label  Value ▾" that opens a floating list.
 * Keyboard: arrows move, Enter/Space choose, Escape or Tab closes (listbox pattern).
 */
function Dropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  align = "left",
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.id === value) ?? options[0];
  const changed = value !== options[0].id;

  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.id === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i].id);
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className={`inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] bg-white pl-4 pr-3 text-sm transition-[border-color,box-shadow] duration-300 hover:border-[#b9bdc8] ${
          open ? "border-ink shadow-[0_0_0_4px_rgb(15_26_46/0.06)]" : changed ? "border-navy" : "border-line"
        }`}
      >
        <span className="text-muted">{label}</span>
        <span className="font-semibold text-ink">{current.label}</span>
        <ChevronDown size={16} className={`text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <m.ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${id}-${active}`}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: EASE_OUT_SOFT }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") setActive((a) => Math.min(options.length - 1, a + 1));
              else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
              else if (e.key === "Home") setActive(0);
              else if (e.key === "End") setActive(options.length - 1);
              else if (e.key === "Enter" || e.key === " ") choose(active);
              else if (e.key === "Escape") {
                setOpen(false);
                button.current?.focus({ preventScroll: true });
              } else if (e.key === "Tab") setOpen(false);
              else return;
              if (e.key !== "Tab") e.preventDefault();
            }}
            className={`absolute top-full z-30 mt-2 min-w-[15rem] rounded-2xl bg-white p-1.5 shadow-[0_24px_50px_-18px_rgb(10_21_39/0.42)] ring-1 ring-line outline-none ${
              align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"
            }`}
          >
            {options.map((o, i) => {
              const selected = o.id === value;
              return (
                <li
                  key={o.id}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    i === active ? "bg-cloud" : ""
                  } ${selected ? "font-semibold text-ink" : "text-ink-soft"}`}
                >
                  {o.label}
                  <CheckIcon size={16} className={`shrink-0 text-gold-deep transition-opacity ${selected ? "opacity-100" : "opacity-0"}`} />
                </li>
              );
            })}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function SheetGroup({ title, role = "radiogroup", children }: { title: string; role?: "radiogroup" | "group"; children: React.ReactNode }) {
  const id = useId();
  return (
    <section className="border-b border-line py-5 first:pt-1 last-of-type:border-0">
      <h3 id={id} className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
        {title}
      </h3>
      <div role={role} aria-labelledby={id} onKeyDown={role === "radiogroup" ? onRadioGroupKeys : undefined} className="mt-3 flex flex-wrap gap-2">
        {children}
      </div>
    </section>
  );
}

/** Phone bottom sheet for the filters. Drag the handle down (or tap outside, or press Escape) to close. */
function FilterSheet({ open, onClose, count, children }: { open: boolean; onClose: () => void; count: number; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const mounted = useHydrated(); // the sheet is portalled into <body>, so client only
  useScrollLock(open);
  useDialog(panel, open, onClose);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden" data-lenis-prevent>
          <m.div
            className="absolute inset-0 bg-night/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={`Filter and sort, ${count} ${count === 1 ? "watch" : "watches"}`}
            className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[1.75rem] bg-white shadow-[0_-20px_60px_-20px_rgb(10_21_39/0.5)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 42 }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => (info.offset.y > 110 || info.velocity.y > 600) && onClose()}
          >
            <div className="shrink-0 cursor-grab touch-none px-5 pb-2 pt-2.5 active:cursor-grabbing" onPointerDown={(e) => drag.start(e)}>
              <span aria-hidden="true" className="mx-auto block h-1.5 w-10 rounded-full bg-line" />
              <div className="mt-3 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Filter &amp; sort</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={onClose}
                  className="grid h-10 w-10 place-items-center rounded-full bg-cloud transition-[background-color,scale] hover:bg-line active:scale-95"
                >
                  <CloseIcon size={19} />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto overscroll-contain px-5">{children}</div>
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
