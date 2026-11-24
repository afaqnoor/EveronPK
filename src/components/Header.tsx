"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { nav, site } from "@/config/site";
import { products } from "@/data/products";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { generalEnquiry } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { BagIcon, ChevronRight, CloseIcon, MenuIcon, SearchIcon, WhatsAppIcon } from "./Icons";

export const OPEN_CART_EVENT = "everon:open-cart";

function useLockScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [locked]);
}

export function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useLockScroll(menuOpen);

  // close overlays on navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className={`sticky top-0 z-40 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 transition-shadow ${
        scrolled ? "shadow-[0_1px_0_var(--color-line),0_8px_24px_-16px_rgb(11_17_36/0.25)]" : "shadow-[0_1px_0_var(--color-line)]"
      }`}
    >
      <div className="container-x flex h-16 items-center gap-3 lg:h-[4.5rem]">
        <button
          type="button"
          className="-ml-2 grid h-11 w-11 place-items-center rounded-lg text-ink hover:bg-mist lg:hidden"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <MenuIcon size={24} />
        </button>

        <Logo markClassName="h-7 sm:h-8" textClassName="text-xl sm:text-2xl" />

        <nav aria-label="Main" className="ml-6 hidden flex-1 items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative rounded-lg px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-blue ${
                isActive(item.href) ? "text-blue" : "text-ink"
              }`}
            >
              {item.label}
              {isActive(item.href) && <span className="absolute inset-x-3 -bottom-[0.9rem] h-0.5 rounded-full bg-blue" />}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-lg text-ink hover:bg-mist"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
          >
            <SearchIcon size={22} />
          </button>
          <a
            href={generalEnquiry()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-wa hover:bg-mist md:inline-flex"
          >
            <WhatsAppIcon size={20} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            className="relative grid h-11 w-11 place-items-center rounded-lg text-ink hover:bg-mist"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            onClick={() => window.dispatchEvent(new Event(OPEN_CART_EVENT))}
          >
            <BagIcon size={23} />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-blue px-1 text-[0.6875rem] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} isActive={isActive} />
    </header>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const id = useId();

  useEffect(() => inputRef.current?.focus(), []);

  const term = q.trim().toLowerCase();
  const matches = term
    ? products
        .filter((p) => `${p.name} ${p.colour} ${p.category} ${p.short}`.toLowerCase().includes(term))
        .slice(0, 5)
    : [];

  return (
    <div className="absolute inset-x-0 top-full border-t border-line bg-white shadow-xl">
      <div className="container-x py-4">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(term ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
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
              placeholder="Search watches, e.g. rose gold, leather, chronograph"
              className="field pl-11"
              autoComplete="off"
            />
          </div>
          <button type="button" className="grid h-12 w-12 place-items-center rounded-lg hover:bg-mist" aria-label="Close search" onClick={onClose}>
            <CloseIcon size={22} />
          </button>
        </form>
        {term && (
          <ul className="mt-3 divide-y divide-line">
            {matches.length === 0 && <li className="py-3 text-sm text-muted">No watches match “{q.trim()}”.</li>}
            {matches.map((p) => (
              <li key={p.slug}>
                <Link href={`/product/${p.slug}`} className="flex items-center gap-3 py-2.5 hover:text-blue" onClick={onClose}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-sand">
                    <Image src={p.images[0]} alt="" width={48} height={48} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{p.name}</span>
                    <span className="block text-xs text-muted">{p.colour}</span>
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose, isActive }: { open: boolean; onClose: () => void; isActive: (h: string) => boolean }) {
  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-night/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 left-0 flex w-[min(22rem,88vw)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out-soft ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <Logo markClassName="h-7" textClassName="text-xl" />
          <button type="button" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-mist" aria-label="Close menu" onClick={onClose}>
            <CloseIcon size={22} />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-2 py-3">
          <Link
            href="/"
           
            className="flex items-center justify-between rounded-lg px-3 py-3.5 text-base font-semibold hover:bg-mist"
          >
            Home <ChevronRight size={18} className="text-muted" />
          </Link>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
             
              className={`flex items-center justify-between rounded-lg px-3 py-3.5 text-base font-semibold hover:bg-mist ${
                isActive(item.href) ? "text-blue" : ""
              }`}
            >
              {item.label}
              <ChevronRight size={18} className="text-muted" />
            </Link>
          ))}
          <div className="mx-3 my-3 border-t border-line" />
          {[
            ["/about", "Our story"],
            ["/faq", "FAQs"],
            ["/contact", "Contact us"],
            ["/policies/shipping", "Delivery information"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="block rounded-lg px-3 py-2.5 text-[0.9375rem] text-ink-soft hover:bg-mist">
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">
            <WhatsAppIcon size={20} /> Chat on WhatsApp
          </a>
          <p className="mt-3 text-center text-xs text-muted">
            Cash on Delivery across Pakistan · {site.hours}
          </p>
        </div>
      </div>
    </div>
  );
}
