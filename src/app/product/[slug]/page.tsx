import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { categories, getProduct, products, related } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductActions } from "@/components/ProductActions";
import { Price, ProductGrid } from "@/components/ProductCard";
import { Breadcrumbs, SectionHeader } from "@/components/Section";
import { CashIcon, CheckIcon, ExchangeIcon, ShieldIcon, TruckIcon } from "@/components/Icons";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const description = `${p.short} ${formatPrice(p.price)} with Cash on Delivery across Pakistan.`;
  return {
    title: `${p.name} (${p.colour})`,
    description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description, url: `/product/${p.slug}` },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  const cat = categories[p.category];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images.map((src) => `${site.url}${src}`),
    brand: { "@type": "Brand", name: site.name },
    color: p.colour,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: p.price,
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/product/${p.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: `/collections/${p.category}`, label: cat.title },
          ]}
          current={p.name}
        />
      </div>

      <section className="container-x grid gap-8 py-6 lg:grid-cols-2 lg:gap-14 lg:py-10">
        <ProductGallery p={p} />

        <div>
          <p className="eyebrow">{cat.title}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{p.name}</h1>
          <p className="mt-1 text-ink-soft">{p.colour}</p>

          <div className="mt-5">
            <Price price={p.price} compareAt={p.compareAt} size="lg" />
            <p className="mt-1.5 text-sm text-muted">
              {p.price >= site.shipping.freeOver ? "Free delivery" : `+ ${formatPrice(site.shipping.fee)} delivery`} · Cash on Delivery available
            </p>
          </div>

          <p className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${p.inStock ? "text-wa" : "text-sale"}`}>
            <span className={`h-2 w-2 rounded-full ${p.inStock ? "bg-wa-bright" : "bg-sale"}`} />
            {p.inStock ? "In stock, ready to ship" : "Sold out"}
          </p>

          <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">{p.short}</p>

          <ul className="mt-5 space-y-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-[0.9375rem]">
                <CheckIcon size={18} className="mt-0.5 shrink-0 text-blue" /> {h}
              </li>
            ))}
          </ul>

          <div className="mt-7">
            <ProductActions p={p} />
          </div>

          <ul className="mt-8 grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
            {[
              { Icon: CashIcon, t: "Cash on Delivery", d: "Pay when it arrives" },
              { Icon: TruckIcon, t: `Delivery in ${site.shipping.days}`, d: `Free over ${formatPrice(site.shipping.freeOver)}` },
              { Icon: ExchangeIcon, t: `${site.returns.days}-day exchange`, d: "Unused, in original box" },
              { Icon: ShieldIcon, t: "Warranty", d: site.warranty },
            ].map(({ Icon, t, d }) => (
              <li key={t} className="flex items-start gap-3">
                <Icon size={22} className="mt-0.5 shrink-0 text-blue" />
                <span>
                  <span className="block text-sm font-semibold">{t}</span>
                  <span className="block text-sm text-muted">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-line bg-mist">
        <div className="container-x grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">About this watch</h2>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">{p.description}</p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">Specifications</h2>
            <dl className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {p.specs.map((s) => (
                <div key={s.label} className="grid grid-cols-[8.5rem_1fr] gap-4 px-5 py-3.5 text-[0.9375rem] sm:grid-cols-[11rem_1fr]">
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="container-x py-14 sm:py-20">
        <SectionHeader eyebrow="You may also like" title="More from Everon" link={{ href: `/collections/${p.category}`, label: `All ${cat.title.toLowerCase()}` }} />
        <ProductGrid items={related(p)} />
      </section>
    </>
  );
}
