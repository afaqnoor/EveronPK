import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { categories, getProduct, products, related } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { absoluteImageUrl } from "@/lib/images";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductActions } from "@/components/ProductActions";
import { SplitWords } from "@/components/SplitWords";
import { Price, ProductGrid, WaterBadge } from "@/components/ProductCard";
import { Breadcrumbs, MobileViewAll, SectionHeader } from "@/components/Section";
import { JsonLd } from "@/components/JsonLd";
import { MobileBuyBar } from "@/components/MobileBuyBar";
import Link from "next/link";
import { CashIcon, CheckIcon, ChevronRight, DropIcon, GiftIcon, HeadsetIcon, ShieldIcon, TruckIcon } from "@/components/Icons";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const description = `${p.short} ${formatPrice(p.price)} with Cash on Delivery across Pakistan.`;
  return pageMeta({
    title: `${p.name} (${p.colour})`,
    description,
    path: `/product/${p.slug}`,
    image: `/og/${p.slug}.png`,
    imageAlt: `${p.name}, ${p.colour}, ${formatPrice(p.price)}`,
  });
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  const cat = categories[p.category];
  const url = `${site.url}/product/${p.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    sku: p.slug,
    description: p.description,
    image: p.images.map(absoluteImageUrl),
    url,
    brand: { "@type": "Brand", name: site.name },
    category: `Watches > ${cat.title}`,
    color: p.colour,
    additionalProperty: p.specs.map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "PKR",
      price: p.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": `${site.url}/#store` },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: p.price >= site.shipping.freeOver ? 0 : site.shipping.fee, currency: "PKR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: site.shipping.minDays, maxValue: site.shipping.maxDays, unitCode: "DAY" },
        },
      },
      // no change-of-mind returns; damaged or wrong items are replaced (see /policies/returns/)
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "PK",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnLink: `${site.url}/policies/returns/`,
      },
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: `/collections/${p.category}`, label: cat.title },
          ]}
          current={p.name}
          currentHref={`/product/${p.slug}`}
        />
      </div>

      <section data-area="product" className="container-x grid gap-8 py-6 lg:grid-cols-2 lg:gap-14 lg:py-10">
        <ProductGallery p={p} />

        <div>
          <p className="eyebrow intro-up">{cat.title}</p>
          <h1 className="intro headline mt-3 text-4xl sm:text-5xl">
            <SplitWords text={p.name} />
          </h1>
          <p className="intro-up mt-2 text-ink-soft [--d:200ms]">{p.colour}</p>

          <div className="intro-up mt-5 [--d:260ms]">
            <Price price={p.price} compareAt={p.compareAt} size="lg" />
            <p className="mt-1.5 text-sm text-muted">
              {p.price >= site.shipping.freeOver ? "Free delivery" : `+ ${formatPrice(site.shipping.fee)} delivery`} · Cash on Delivery available
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className={`inline-flex items-center gap-2 text-sm font-semibold ${p.inStock ? "text-wa" : "text-sale"}`}>
              <span className={`h-2 w-2 rounded-full ${p.inStock ? "bg-wa-bright" : "bg-sale"}`} />
              {p.inStock ? "In stock, ready to ship" : "Sold out"}
            </p>
            {p.waterResistant && <WaterBadge size="md" />}
          </div>

          <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">{p.short}</p>

          <ul className="mt-5 space-y-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-[0.9375rem]">
                <CheckIcon size={18} className="mt-0.5 shrink-0 text-gold-deep" /> {h}
              </li>
            ))}
          </ul>

          {p.waterResistant && (
            <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-[#e7f1fb] px-4 py-3 text-sm text-[#0f3d6b]">
              <DropIcon size={19} strokeWidth={2} className="mt-0.5 shrink-0 text-[#155a9c]" />
              <span>
                <strong>Water resistant.</strong> Safe for hand washing, rain and splashes. Please take it off before swimming or a shower.
              </span>
            </p>
          )}

          <div className="mt-7">
            <ProductActions p={p} />
          </div>

          <ul className="mt-8 grid gap-4 rounded-3xl border border-line p-5 sm:grid-cols-2 sm:p-6">
            {[
              { Icon: CashIcon, t: "Cash on Delivery", d: "Pay when it arrives" },
              { Icon: TruckIcon, t: `Delivery in ${site.shipping.days}`, d: `Free from ${formatPrice(site.shipping.freeOver)}` },
              { Icon: HeadsetIcon, t: "WhatsApp support", d: site.hours },
              { Icon: GiftIcon, t: "Gift box included", d: "Every watch comes gift-ready" },
            ].map(({ Icon, t, d }) => (
              <li key={t} className="flex items-start gap-3">
                <Icon size={22} className="mt-0.5 shrink-0 text-gold-deep" />
                <span>
                  <span className="block text-sm font-semibold">{t}</span>
                  <span className="block text-sm text-muted">{d}</span>
                </span>
              </li>
            ))}
            <li className="sm:col-span-2">
              <Link href="/policies/returns" className="group flex items-start gap-3 border-t border-line pt-4">
                <ShieldIcon size={22} className="mt-0.5 shrink-0 text-gold-deep" />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">Damaged or wrong watch? Free replacement</span>
                  <span className="block text-sm text-muted group-hover:text-gold-deep">Tell us within {site.damaged.reportWithinHours} hours of delivery. See how</span>
                </span>
                <ChevronRight size={18} className="mt-0.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="border-y border-line bg-mist">
        <div className="container-x grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal className="display text-2xl sm:text-3xl">About this watch</h2>
            <p data-reveal className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">{p.description}</p>
          </div>
          <div>
            <h2 data-reveal className="display text-2xl sm:text-3xl">Specifications</h2>
            <dl data-reveal className="mt-4 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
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

      <section data-area="related_products" className="container-x py-14 sm:py-20">
        <SectionHeader eyebrow="You may also like" title="More from *Everon*" link={{ href: `/collections/${p.category}`, label: `All ${cat.title.toLowerCase()}` }} />
        <ProductGrid items={related(p)} />
        <MobileViewAll href={`/collections/${p.category}`} label={`All ${cat.title.toLowerCase()}`} />
      </section>

      <MobileBuyBar p={p} />
    </>
  );
}
