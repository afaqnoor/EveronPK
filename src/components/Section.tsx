import Link from "next/link";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { ArrowRight, CashIcon, ChevronDown, ExchangeIcon, ShieldIcon, TruckIcon } from "./Icons";

export function SectionHeader({
  eyebrow,
  title,
  link,
  align = "between",
}: {
  eyebrow?: string;
  title: string;
  link?: { href: string; label: string };
  align?: "between" | "center";
}) {
  if (align === "center") {
    return (
      <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      </div>
    );
  }
  return (
    <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {link && (
        <Link href={link.href} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue hover:text-blue-deep">
          {link.label}
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function TrustBar({ className = "" }: { className?: string }) {
  const items = [
    { Icon: CashIcon, title: "Cash on Delivery", text: "All over Pakistan" },
    { Icon: TruckIcon, title: "Free delivery", text: `On orders over ${formatPrice(site.shipping.freeOver)}` },
    { Icon: ExchangeIcon, title: `${site.returns.days}-day exchange`, text: "Easy, no-fuss swaps" },
    { Icon: ShieldIcon, title: "Warranty included", text: site.warranty },
  ];
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 ${className}`}>
      {items.map(({ Icon, title, text }) => (
        <li key={title} className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-tint text-blue">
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

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((f) => (
        <details key={f.q} className="group px-5 sm:px-6">
          <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-left font-semibold">
            {f.q}
            <ChevronDown size={20} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="-mt-1 pb-5 text-[0.9375rem] leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro, crumbs }: { eyebrow?: string; title: string; intro?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <div className="border-b border-line bg-mist">
      <div className="container-x py-10 sm:py-14">
        {crumbs && <Breadcrumbs items={crumbs} current={title} />}
        {eyebrow && <p className="eyebrow mt-4">{eyebrow}</p>}
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-ink-soft">{intro}</p>}
      </div>
    </div>
  );
}

export function Breadcrumbs({ items, current }: { items: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c) => (
          <li key={c.href} className="flex items-center gap-1.5">
            <Link href={c.href} className="hover:text-blue">
              {c.label}
            </Link>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
