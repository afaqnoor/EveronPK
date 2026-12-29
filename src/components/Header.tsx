"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { nav, shopMenu } from "@/config/site";
import { hasSale, products, showcase } from "@/data/products";
import { CART_ADDED_EVENT, openCart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { useScrollLock } from "@/lib/scroll-lock";
import { searchProducts } from "@/lib/search";
import { track } from "@/lib/analytics";
import { useDialog } from "@/lib/useDialog";
import { generalEnquiry } from "@/lib/whatsapp";
import { useWishlist } from "@/lib/wishlist";
import { Logo } from "./Logo";
import { SocialLinks } from "./Social";
import {
  CartIcon,
  ChatIcon,
  ChevronDown,
  ChevronRight,
  CloseIcon,
  GridIcon,
  HeartIcon,
  HomeIcon,
  InfoIcon,
  QuestionIcon,
  SearchIcon,
  SparkIcon,
  TagIcon,
  TruckIcon,
  WhatsAppIcon,
} from "./Icons";
import { Img } from "@/components/Img";
import { imageEntry } from "@/lib/images";

/** Header icons grow with the screen, like the reference design. */
const iconSize = "size-[1.375rem] lg:size-[clamp(1.375rem,1.8vw,1.7rem)]";

const shopPaths = ["/shop", "/collections", "/product"];

export function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const saved = useWishlist().length;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const bag = useRef<HTMLSpanElement>(null);

  useScrollLock(menuOpen);

  // close overlays on navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  // Hide while scrolling down, come back on the way up, and always show near the top of the page.
  // Kept on the element (data-hidden, see .site-header in globals.css) rather than in React state,
  // so nothing can re-apply a stale "hidden" after a page change.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    delete el.dataset.hidden; // every page starts with the header showing
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 420) {
        delete el.dataset.hidden;
        last = y;
        return;
      }
      if (Math.abs(y - last) < 6) return;
      if (y > last) el.dataset.hidden = "";
      else delete el.dataset.hidden;
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    // little bounce on the cart whenever something is added
    const onAdded = () => {
      if (headerRef.current) delete headerRef.current.dataset.hidden;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        bag.current?.animate(
          [{ transform: "scale(1) rotate(0)" }, { transform: "scale(1.28) rotate(-10deg)" }, { transform: "scale(0.92) rotate(6deg)" }, { transform: "scale(1) rotate(0)" }],
          { duration: 550, easing: "ease-out" },
        );
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(CART_ADDED_EVENT, onAdded);
    };
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  // On the home page (large screens) the header sits over the hero until you scroll: the links are on the
  // hero's light side and the icons over its navy panel, so the icons turn white there.
  const overHero = pathname === "/" && !scrolled && !searchOpen;
  const iconBtn = `relative grid h-10 w-10 place-items-center sm:h-11 sm:w-11 rounded-full transition-colors hover:bg-cloud ${
    overHero ? "lg:text-white lg:hover:bg-white/10" : ""
  }`;

  // The menu is rendered outside <header>: the header's backdrop-filter would otherwise
  // become the containing block for the menu's position:fixed overlay and clip it.
  return (
    <>
      <header
        ref={headerRef}
        data-pinned={searchOpen || menuOpen || undefined}
        className={`site-header sticky top-0 z-40 bg-white/90 text-ink shadow-[0_1px_0_var(--color-line),0_10px_30px_-24px_rgb(10_21_39/0.35)] backdrop-blur-xl transition-[background-color,color,box-shadow,transform] duration-500 ease-out-soft ${
          overHero ? "lg:bg-transparent lg:shadow-none lg:backdrop-blur-none" : ""
        }`}
      >
        <div className="container-x header-x flex h-16 items-center gap-2 lg:grid lg:h-[var(--header-h)] lg:grid-cols-[1fr_auto_1.25fr] lg:gap-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              className="group grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cloud text-ink transition-[background-color,scale] duration-300 hover:bg-line active:scale-95 lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <MenuGlyph />
            </button>
            <Logo
              className="gap-2.5 lg:gap-3"
              markClassName="h-7 sm:h-8 lg:h-[clamp(1.85rem,2.75vw,2.5rem)]"
              textClassName="text-xl sm:text-[1.6rem] lg:text-[clamp(1.35rem,1.95vw,1.9rem)]"
            />
          </div>

          <nav aria-label="Main" className="hidden items-center lg:flex lg:gap-[clamp(1.75rem,3.2vw,3rem)]">
            {nav.map((item) =>
              "menu" in item ? (
                <ShopMenu key={item.href} active={shopPaths.some((p) => pathname.startsWith(p))} pathname={pathname} />
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="nav-link"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center justify-end gap-0 sm:gap-1 lg:gap-[clamp(0.125rem,calc(4.6vw_-_2.75rem),1.5rem)]">
            <button type="button" className={iconBtn} aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((v) => !v)}>
              <SearchIcon strokeWidth={2} className={iconSize} />
            </button>
            <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist, ${saved} saved`}>
              <HeartIcon strokeWidth={2} className={iconSize} />
              {saved > 0 && <Count n={saved} />}
            </Link>
            <button
              type="button"
              className={iconBtn}
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              onClick={openCart}
            >
              <span ref={bag} className="grid place-items-center">
                <CartIcon strokeWidth={2} className={iconSize} />
              </span>
              <Count n={count} />
            </button>
          </div>
        </div>

        <AnimatePresence>{searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}</AnimatePresence>
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} isActive={isActive} saved={saved} />
    </>
  );
}

/** Gold count bubble on the header icons. */
function Count({ n }: { n: number }) {
  return (
    <span
      key={n}
      aria-hidden="true"
      className="absolute right-0 top-0 grid h-[1.125rem] min-w-[1.125rem] animate-[pop-in_0.35s_var(--ease-out-soft)] place-items-center rounded-full bg-gold px-1 text-[0.625rem] font-extrabold text-navy-deep lg:h-[clamp(1.125rem,1.35vw,1.3rem)] lg:min-w-[clamp(1.125rem,1.35vw,1.3rem)] lg:text-[clamp(0.625rem,0.75vw,0.75rem)]"
    >
      {n}
    </span>
  );
}

/**
 * "Shop ▾" in the header: opens on hover or click, closes on Escape, outside click or leaving it.
 * A click on a menu that hovering has just opened keeps it open rather than toggling it shut: on a
 * tablet or touch laptop one tap fires both "mouse enter" and "click".
 */
function ShopMenu({ active, pathname }: { active: boolean; pathname: string }) {
  const [open, setOpen] = useState(false);
  const openedByHover = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className="relative"
      onMouseEnter={() => {
        if (!open) openedByHover.current = true;
        setOpen(true);
      }}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        data-active={active || undefined}
        onClick={() => {
          if (open && openedByHover.current) openedByHover.current = false; // keep it open
          else setOpen(!open);
        }}
        className="nav-link inline-flex items-center gap-1"
      >
        Shop <ChevronDown size={16} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id={id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_SOFT }}
            className="absolute left-1/2 top-full z-50 w-60 -translate-x-1/2 pt-4"
          >
            <ul className="rounded-2xl bg-white p-2 text-ink shadow-[0_24px_50px_-20px_rgb(10_21_39/0.45)] ring-1 ring-line">
              {shopMenu.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href || pathname === `${l.href}/` ? "page" : undefined}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-cloud aria-[current=page]:text-gold-deep"
                  >
                    {l.label}
                    <ChevronRight size={15} className="text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const id = useId();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const term = q.trim();
  const matches = term ? searchProducts(products, term).slice(0, 5) : [];
  // shown when nothing matches, so the search never ends in a dead end
  const popular = products.filter((p) => p.badges.includes("bestseller") && p.inStock).slice(0, 3);

  // analytics: what people search for (once they stop typing), and how many watches it found.
  // Searches that find nothing show what customers want that the shop doesn't have.
  const found = matches.length;
  useEffect(() => {
    if (term.length < 2) return;
    const t = setTimeout(() => track("search", { search_term: term.toLowerCase().slice(0, 60), results: found, area: "header_search" }), 1200);
    return () => clearTimeout(t);
  }, [term, found]);

  return (
    <m.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: EASE_OUT_SOFT }}
      className="absolute inset-x-0 top-full border-t border-line bg-white text-ink shadow-2xl"
    >
      <div className="container-x py-4">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
            onClose();
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor={id} className="sr-only">
            Search watches
          </label>
          <div className="relative flex-1">
            <SearchIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              ref={inputRef}
              id={id}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search watches, e.g. rose gold, crystal, chronograph"
              className="field rounded-full! pl-11"
              autoComplete="off"
            />
          </div>
          <button type="button" className="grid h-12 w-12 place-items-center rounded-full hover:bg-cloud" aria-label="Close search" onClick={onClose}>
            <CloseIcon size={22} />
          </button>
        </form>
        {term && matches.length === 0 && (
          <div className="mt-3">
            <p className="py-2 text-sm text-ink-soft">
              No watches match “{term}”. Check the spelling, or try one of these:
            </p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {[
                ["/collections/men", "Men's watches"],
                ["/collections/women", "Women's watches"],
                ["/collections/couple", "Couple sets"],
                ["/shop", "Shop all"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} onClick={onClose} className="inline-flex h-9 items-center rounded-full bg-cloud px-3.5 text-sm font-medium hover:bg-line">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            {popular.length > 0 && <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-muted">Bestsellers</p>}
          </div>
        )}
        {term && (
          <ul className="mt-3 divide-y divide-line">
            {(matches.length ? matches : popular).map((p, i) => (
              <m.li key={p.slug} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04, duration: 0.3 }}>
                <Link href={`/product/${p.slug}`} className="flex items-center gap-3 py-2.5 hover:text-gold-deep" onClick={onClose}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-cloud">
                    <Img src={p.images[0]} alt="" sizes="48px" className="h-full w-full object-contain mix-blend-multiply" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{p.name}</span>
                    <span className="block text-xs text-muted">{p.colour}</span>
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(p.price)}</span>
                </Link>
              </m.li>
            ))}
          </ul>
        )}
      </div>
    </m.div>
  );
}

/** Two-line menu icon: the short line stretches out on hover. */
function MenuGlyph() {
  return (
    <span aria-hidden="true" className="flex w-[1.125rem] flex-col items-end gap-[5px]">
      <span className="h-[2px] w-full rounded-full bg-current" />
      <span className="h-[2px] w-[60%] rounded-full bg-current transition-[width] duration-300 ease-out-soft group-hover:w-full" />
    </span>
  );
}

const menuList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.1 } },
};
const menuItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT_SOFT } },
};

/** The four category tiles at the top of the phone menu (same photos as the home page). */
const menuTiles = [
  { href: "/collections/men", label: "Men", img: showcase.categories.men },
  { href: "/collections/women", label: "Women", img: showcase.categories.women },
  { href: "/collections/couple", label: "Couple Sets", img: showcase.categories.couple },
  { href: "/collections/bestsellers", label: "Bestsellers", img: showcase.categories.bestsellers },
];

function MobileMenu({ open, onClose, isActive, saved }: { open: boolean; onClose: () => void; isActive: (h: string) => boolean; saved: number }) {
  const panel = useRef<HTMLDivElement>(null);
  useDialog(panel, open, onClose);

  const main = [
    { href: "/", label: "Home", Icon: HomeIcon },
    { href: "/collections/new-arrivals", label: "New Arrivals", Icon: SparkIcon },
    ...(hasSale ? [{ href: "/collections/sale", label: "On Sale", Icon: TagIcon, pill: "Sale" }] : []),
    { href: "/shop", label: "Shop All", Icon: GridIcon },
  ];
  const more = [
    { href: "/about", label: "About us", Icon: InfoIcon },
    { href: "/contact", label: "Contact us", Icon: ChatIcon },
    { href: "/faq", label: "FAQs", Icon: QuestionIcon },
    { href: "/policies/shipping", label: "Delivery information", Icon: TruckIcon },
    { href: "/wishlist", label: "Wishlist", Icon: HeartIcon, count: saved },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" data-lenis-prevent>
          <m.div
            className="absolute inset-0 bg-night/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-[min(23rem,90vw)] flex-col overflow-hidden rounded-r-[1.75rem] bg-white shadow-2xl"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between px-4">
              <Logo markClassName="h-7" textClassName="text-xl" />
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full bg-cloud transition-[background-color,scale] duration-300 hover:bg-line active:scale-95"
                aria-label="Close menu"
                onClick={onClose}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <m.nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 pb-6 pt-2" variants={menuList} initial="hidden" animate="show">
              <m.p variants={menuItem} className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted">
                Shop by category
              </m.p>
              <ul className="grid grid-cols-2 gap-2.5">
                {menuTiles.map((t) => (
                  <m.li key={t.href} variants={menuItem}>
                    <Link
                      href={t.href}
                      aria-current={isActive(t.href) ? "page" : undefined}
                      className="group flex flex-col items-center rounded-2xl bg-cloud px-2 pb-2.5 pt-2 ring-1 ring-transparent transition-[box-shadow,background-color] duration-300 hover:bg-line/70 aria-[current=page]:ring-gold"
                    >
                      <span className="block h-16 w-full mix-blend-multiply">
                        <Img
                          src={t.img}
                          alt=""
                          sizes="120px"
                          className={`mx-auto block h-full w-auto object-contain brightness-[1.08] contrast-[1.04] transition-transform duration-500 ease-out-soft group-hover:scale-105 ${imageEntry(t.img).white ? "" : "edge-fade"}`}
                        />
                      </span>
                      <span className="mt-1.5 text-sm font-semibold">{t.label}</span>
                    </Link>
                  </m.li>
                ))}
              </ul>

              <ul className="mt-4 space-y-1">
                {main.map(({ href, label, Icon, pill }) => (
                  <m.li key={href} variants={menuItem}>
                    <Link
                      href={href}
                      aria-current={isActive(href) ? "page" : undefined}
                      className="group flex items-center gap-3 rounded-2xl px-2 py-2.5 font-display text-[1.0625rem] font-bold tracking-tight transition-colors hover:bg-cloud aria-[current=page]:bg-cloud aria-[current=page]:text-gold-deep"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy text-white">
                        <Icon size={18} />
                      </span>
                      {label}
                      {pill && <span className="rounded-full bg-sale px-2 py-0.5 text-[0.6875rem] font-bold leading-tight text-white">{pill}</span>}
                      <ChevronRight size={18} className="ml-auto text-muted transition-transform duration-300 group-hover:translate-x-0.5" />
                    </Link>
                  </m.li>
                ))}
              </ul>

              <m.div variants={menuItem} className="my-4 border-t border-line" />

              <ul className="space-y-0.5">
                {more.map(({ href, label, Icon, count }) => (
                  <m.li key={href} variants={menuItem}>
                    <Link
                      href={href}
                      aria-current={isActive(href) ? "page" : undefined}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 text-[0.9375rem] font-medium text-ink-soft transition-colors hover:bg-cloud hover:text-ink aria-[current=page]:text-gold-deep"
                    >
                      <Icon size={19} className="shrink-0 text-muted" />
                      {label}
                      {count ? <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[0.6875rem] font-extrabold text-navy-deep">{count}</span> : null}
                    </Link>
                  </m.li>
                ))}
              </ul>

              <m.div variants={menuItem} className="mt-5 border-t border-line pt-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Follow us</p>
                <SocialLinks tone="light" className="mt-3" />
              </m.div>
            </m.nav>

            <div className="shrink-0 border-t border-line px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
              <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">
                <WhatsAppIcon size={20} /> Chat on WhatsApp
              </a>
              <p className="mt-2 text-center text-xs text-muted">Support 24/7 · Cash on Delivery across Pakistan</p>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
