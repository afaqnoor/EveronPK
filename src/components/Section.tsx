import Link from "next/link";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { JsonLd } from "./JsonLd";
import { SplitWords } from "./SplitWords";
import { Swoosh } from "./Swoosh";
import { FaqGroup } from "./FaqGroup";
import { ArrowRight, CashIcon, GiftIcon, HeadsetIcon, PlusIcon, TruckIcon } from "./Icons";

/** The four reasons to buy, used on the home page, the About page and every product page. */
export const perks = [
  { Icon: CashIcon, title: "Cash on Delivery", text: "Pay when it reaches you" },
  { Icon: TruckIcon, title: "Free Delivery", text: `On orders of ${formatPrice(site.shipping.freeOver)} or more` },
  { Icon: HeadsetIcon, title: "WhatsApp Support", text: site.hours },
  { Icon: GiftIcon, title: "Gift Box Included", text: "Every watch comes gift-ready" },
];

/**
 * Section title. Wrap words in *asterisks* to colour them gold, e.g. "Our *bestsellers*".
 * align="lined" is the centred title with a hairline either side, as on the home page.
 */
export function SectionHeader({
  eyebrow,
  title,
  intro,
  link,
  align = "between",
  tone = "dark",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  link?: { href: string; label: string };
  align?: "between" | "center" | "lined";
  tone?: "dark" | "light";
}) {
  if (align === "lined") {
    return (
      <div className="mb-6 sm:mb-8">
        <h2 data-reveal="words" className="lined-title display text-[1.625rem] sm:text-[2rem]">
          <span>
            <SplitWords text={title} />
          </span>
        </h2>
        {intro && (
          <p data-reveal className="mx-auto mt-3 max-w-xl text-center text-ink-soft">
            {intro}
          </p>
        )}
      </div>
    );
  }
  const center = align === "center";
  return (
    <div className={`mb-10 flex gap-6 sm:mb-14 ${center ? "mx-auto max-w-2xl flex-col items-center text-center" : "items-end justify-between"}`}>
      <div className={center ? "" : "max-w-2xl"}>
        {eyebrow && (
          <p data-reveal="fade" className={`eyebrow ${tone === "light" ? "text-gold-light!" : ""}`}>
            {eyebrow}
          </p>
        )}
        <h2 data-reveal="words" className="display mt-3 text-[2rem] sm:text-[2.6rem]">
          <SplitWords text={title} />
        </h2>
        {intro && (
          <p data-reveal className={`mt-4 text-[1.0625rem] leading-relaxed ${tone === "light" ? "text-white/70" : "text-ink-soft"}`}>
            {intro}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`group hidden shrink-0 items-center gap-2 rounded-full border-[1.5px] px-5 py-2.5 text-sm font-semibold transition-colors sm:inline-flex ${
            tone === "light" ? "border-white/25 hover:border-white" : "border-line hover:border-navy"
          }`}
        >
          {link.label}
          <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

/** Mobile-friendly "view all" link shown under a grid (the header link hides on small screens). */
export function MobileViewAll({ href, label }: { href: string; label: string }) {
  return (
    <div className="mt-10 flex justify-center sm:hidden">
      <Link href={href} className="btn btn-outline">
        {label} <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export function TrustBar({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 ${className}`}>
      {perks.map(({ Icon, title, text }) => (
        <li key={title} data-reveal className="flex flex-col items-center gap-2.5 text-center sm:flex-row sm:items-start sm:gap-3 sm:text-left">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cloud text-navy">
            <Icon size={22} />
          </span>
          <span>
            <span className="block text-sm font-semibold sm:text-[0.9375rem]">{title}</span>
            <span className="block text-xs text-muted sm:text-sm">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** FAQ accordion: one answer open at a time (opening another closes the last one). */
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <FaqGroup className="faq divide-y divide-line border-b border-line">
      {items.map((f) => (
        <details key={f.q} name="faq" className="group" data-reveal>
          <summary className="flex cursor-pointer items-center justify-between gap-5 py-5 text-left text-base font-semibold transition-colors hover:text-gold-deep sm:gap-6 sm:py-6 sm:text-[1.0625rem]">
            {f.q}
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[1.5px] border-line text-ink transition-all duration-500 ease-out-soft group-open:rotate-45 group-open:border-navy group-open:bg-navy group-open:text-white">
              <PlusIcon size={16} />
            </span>
          </summary>
          <p className="max-w-2xl pb-5 pr-12 text-[0.9375rem] leading-relaxed text-ink-soft sm:pb-6">{f.a}</p>
        </details>
      ))}
    </FaqGroup>
  );
}

type Crumb = { href: string; label: string };

/** Title band at the top of inner pages. Words rise in on load (CSS only, no JavaScript needed). */
export function PageHeader({ eyebrow, title, intro, crumbs, current }: { eyebrow?: string; title: string; intro?: string; crumbs?: Crumb[]; current?: { href: string; label?: string } }) {
  return (
    <div className="relative isolate overflow-hidden border-b border-line bg-mist">
      <Swoosh id="ph" className="intro-fade pointer-events-none absolute -right-10 -top-6 -z-10 hidden w-[760px] max-w-none opacity-[0.16] [--d:200ms] sm:block" />
      <div className="container-x py-10 sm:py-16">
        {crumbs && <Breadcrumbs items={crumbs} current={current?.label ?? title} currentHref={current?.href} />}
        {eyebrow && <p className="eyebrow intro-up mt-5 [--d:60ms]">{eyebrow}</p>}
        <h1 className="intro headline mt-3 max-w-4xl text-[2.6rem] sm:text-[3.6rem]">
          <SplitWords text={title} />
        </h1>
        {intro && <p className="intro-up mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft [--d:250ms]">{intro}</p>}
      </div>
    </div>
  );
}

/**
 * Breadcrumb trail. Also tells search engines where the page sits in the site
 * (BreadcrumbList structured data) when `currentHref` is given.
 */
export function Breadcrumbs({ items, current, currentHref }: { items: Crumb[]; current: string; currentHref?: string }) {
  const trail = [...items, ...(currentHref ? [{ href: currentHref, label: current }] : [])];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      {currentHref && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: trail.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.label,
              item: `${site.url}${c.href === "/" ? "/" : `${c.href.replace(/\/$/, "")}/`}`,
            })),
          }}
        />
      )}
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c) => (
          <li key={c.href} className="flex items-center gap-1.5">
            <Link href={c.href} className="link-line hover:text-ink">
              {c.label}
            </Link>
            <span aria-hidden="true" className="text-line">
              /
            </span>
          </li>
        ))}
        <li aria-current="page" className="text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
