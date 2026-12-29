import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { site } from "@/config/site";
import { getProduct, products, showcase } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { ProductGrid } from "@/components/ProductCard";
import { SectionHeader, perks } from "@/components/Section";
import { SplitWords } from "@/components/SplitWords";
import { JsonLd } from "@/components/JsonLd";
import { Img } from "@/components/Img";
import { imageEntry } from "@/lib/images";
import { HeroSlider } from "@/components/home/HeroSlider";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { ArrowRight, MailIcon } from "@/components/Icons";

export const metadata: Metadata = pageMeta({
  title: `${site.name}: Watches for Men & Women in Pakistan`,
  description: site.description,
  path: "/",
  absoluteTitle: true,
  imageAlt: `${site.name}: ${site.tagline}. Modern watches delivered across Pakistan.`,
});

const hasRealNumber = !/^920+$/.test(site.whatsapp);

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "OnlineStore",
              "@id": `${site.url}/#store`,
              name: site.name,
              url: `${site.url}/`,
              logo: `${site.url}/icon-512.png`,
              image: `${site.url}/og/everon.png`,
              description: site.description,
              slogan: site.tagline,
              email: site.email,
              ...(hasRealNumber ? { telephone: `+${site.whatsapp}` } : {}),
              areaServed: { "@type": "Country", name: "Pakistan" },
              currenciesAccepted: "PKR",
              paymentAccepted: site.payments.map((p) => p.label).join(", "),
              sameAs: Object.values(site.social),
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer service",
                availableLanguage: ["English", "Urdu"],
                // WhatsApp support is open 24/7
                hoursAvailable: {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                  opens: "00:00",
                  closes: "23:59",
                },
                email: site.email,
                ...(hasRealNumber ? { telephone: `+${site.whatsapp}` } : {}),
              },
            },
            {
              "@type": "WebSite",
              "@id": `${site.url}/#website`,
              name: site.name,
              url: `${site.url}/`,
              inLanguage: "en-PK",
              publisher: { "@id": `${site.url}/#store` },
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${site.url}/shop/?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }}
      />

      <Hero />
      <Categories />
      <Featured />
      <SaleBanner />
      <WhyChoose />
      <Newsletter />
    </>
  );
}

/* ───────────────────────────── Hero ───────────────────────────── */

const slideCopy = [
  { eyebrow: "Premium Watches", title: "Because you deserve *more.*", sub: "Stylish. Durable. Timeless.", cta: { href: "/shop", label: "Shop Now" } },
  { eyebrow: "Men's Collection", title: "Built for *every* single day.", sub: "Steel, gold and sport.", cta: { href: "/collections/men", label: "Shop Men" } },
  { eyebrow: "Couple Sets", title: "Two watches, *one* story.", sub: "Matching pairs in one gift box.", cta: { href: "/collections/couple", label: "Shop Couple Sets" } },
];

/** Box of a cut-out watch and its stand. On phones it sits a little smaller and higher in the card, so
 * the stand's front shows below it with the name-and-price label on it. */
const stageBox = "left-[8%] right-[8%] top-[2%] aspect-square lg:inset-0 lg:aspect-auto";

function Hero() {
  return (
    <section data-area="home_hero" aria-roledescription="carousel" aria-label="Featured watches" className="relative isolate overflow-hidden bg-[#f4f4f8] lg:-mt-[var(--header-h)]">
      {/* soft light on the left half */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_75%_at_22%_45%,#ffffff,transparent_72%)]" />

      {/* navy panel on the right (large screens): a big disc whose left edge makes the curve */}
      <div
        aria-hidden="true"
        className="absolute left-[61%] top-1/2 -z-10 hidden aspect-square w-[82%] xl:left-[60%] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side_at_26%_50%,#1b3160_0%,#0f1d38_48%,#081122_100%)] shadow-[-26px_0_0_0_rgb(213_216_226/0.55),-70px_0_110px_-10px_rgb(15_29_56/0.35)] lg:block"
      />
      {/* gold sweep and podium glow on the panel */}
      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full lg:block">
        <defs>
          <linearGradient id="hero-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e2bf7e" stopOpacity="0" />
            <stop offset=".35" stopColor="#e2bf7e" />
            <stop offset="1" stopColor="#c99a4c" stopOpacity=".2" />
          </linearGradient>
        </defs>
        <path d="M100,18 C96.5,46 92,74 85.5,100" fill="none" stroke="url(#hero-gold)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d="M100,62 C95,80 90,92 84,100 L100,100 Z" fill="#13254a" fillOpacity=".55" />
      </svg>

      <HeroSlider labels={slideCopy.map((c) => c.eyebrow)}>
        {showcase.hero.map((slide, i) => {
          const copy = slideCopy[i] ?? slideCopy[0];
          const p = getProduct(slide.product);
          const Title = i === 0 ? "h1" : "p";
          return (
            <div key={slide.image} className="container-x header-x grid items-center gap-8 pb-16 pt-10 sm:pt-14 lg:min-h-[clamp(32rem,42vw,41rem)] lg:grid-cols-2 lg:pb-14 lg:pt-[calc(var(--header-h)+1.5rem)]">
              <div className="relative z-10 max-w-xl">
                <p className="eyebrow hero-up [--d:60ms]">{copy.eyebrow}</p>
                <Title className="headline mt-4 text-[2.7rem] text-ink sm:text-[3.6rem] lg:text-[clamp(3.3rem,5.2vw,4.9rem)]">
                  <SplitWords text={copy.title} />
                </Title>
                <p className="hero-up mt-4 text-lg text-ink-soft [--d:380ms] sm:text-[1.375rem]">{copy.sub}</p>
                <Link href={copy.cta.href} className="hero-up btn btn-primary group mt-8 [--d:480ms]">
                  {copy.cta.label} <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>

              {/* phones: a rounded navy card; large screens: on the navy panel. A cut-out watch stands on a display stand. */}
              <div
                className={`relative mx-auto aspect-square w-full max-w-[26rem] overflow-hidden rounded-[2rem] bg-[radial-gradient(closest-side,#1b3160,#0a1527)] lg:mx-0 lg:max-w-none lg:overflow-visible lg:rounded-none lg:bg-none ${
                  slide.cutout ? "hero-stage" : "lg:absolute lg:left-[65%] lg:top-[calc(50%+var(--header-h)/2)] lg:w-[31%] lg:-translate-y-1/2 xl:left-[64%] xl:w-[31.5%]"
                }`}
              >
                {slide.cutout && (
                  <div aria-hidden="true" className={`absolute ${stageBox}`}>
                    <div className="podium" />
                  </div>
                )}
                <div className={`hero-slide-img absolute ${slide.cutout ? stageBox : "inset-[4%] lg:inset-0"}`}>
                  <div className={slide.cutout ? "h-full w-full" : "h-full w-full animate-[float_7s_ease-in-out_infinite]"}>
                    <Img
                      src={slide.image}
                      alt={slide.alt}
                      sizes="(min-width: 1024px) 32vw, min(84vw, 24rem)"
                      priority={i === 0}
                      className={
                        slide.cutout
                          ? "h-full w-full object-contain drop-shadow-[0_14px_22px_rgb(0_0_0/0.45)]"
                          : "h-full w-full rounded-full object-cover [mask-image:radial-gradient(closest-side,#000_64%,transparent)]"
                      }
                    />
                  </div>
                </div>
                {p && (
                  <Link
                    href={`/product/${p.slug}`}
                    className={`hero-up absolute z-10 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-white backdrop-blur-xl transition-colors [--d:650ms] hover:bg-white/20 lg:left-auto ${
                      slide.cutout
                        ? "bottom-3 left-1/2 -translate-x-1/2 text-center lg:bottom-auto lg:right-[-8%] lg:top-[64%] lg:translate-x-0 xl:top-[70%] lg:text-left"
                        : "bottom-4 left-4 lg:-bottom-1 lg:right-[2%]"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-white/75">{p.name.replace(/^Everon /, "")}</span>
                    <span className="block text-sm font-bold text-gold-light">{formatPrice(p.price)}</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </HeroSlider>
    </section>
  );
}

/* ─────────────────────────── Categories ─────────────────────────── */

function Categories() {
  const tiles = [
    { href: "/collections/men", label: "Men's Watches", img: showcase.categories.men },
    { href: "/collections/women", label: "Women's Watches", img: showcase.categories.women },
    { href: "/collections/couple", label: "Couple Sets", img: showcase.categories.couple },
    { href: "/collections/bestsellers", label: "Bestsellers", img: showcase.categories.bestsellers },
  ];
  return (
    <section data-area="home_categories" className="container-x pt-8 sm:pt-10">
      <SectionHeader align="lined" title="Shop by Category" />
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.href} data-reveal>
            <Link
              href={t.href}
              className="group relative isolate flex h-full flex-col overflow-hidden rounded-2xl bg-cloud shadow-[0_1px_2px_rgb(15_26_46/0.05)] transition-shadow duration-500 hover:shadow-[0_18px_40px_-24px_rgb(15_26_46/0.45)] sm:aspect-[8/5] sm:h-auto"
            >
              {/* white-background photo: brightened to pure white, which "multiply" turns into the tile colour.
                  Phones: the photo has its own space above the name; larger screens: the name sits over its foot. */}
              <div aria-hidden="true" className="relative mx-auto mt-2 aspect-square w-[82%] mix-blend-multiply sm:absolute sm:left-1/2 sm:top-[-3%] sm:mt-0 sm:h-[88%] sm:w-auto sm:-translate-x-1/2">
                <Img
                  src={t.img}
                  alt=""
                  sizes="(min-width: 1024px) 300px, 45vw"
                  className={`h-full w-full object-cover brightness-[1.08] contrast-[1.04] transition-transform duration-700 ease-out-soft group-hover:-rotate-2 group-hover:scale-[1.07] ${imageEntry(t.img).white ? "" : "edge-fade"}`}
                />
              </div>
              <span className="relative z-10 mt-auto flex w-full items-center justify-between gap-2 px-3 pb-3 pt-1 sm:p-4">
                <span className="text-[0.8125rem] font-semibold leading-tight sm:text-sm">{t.label}</span>
                <span className="grid h-6 w-6 shrink-0 sm:h-7 sm:w-7 place-items-center rounded-full bg-navy text-white transition-transform duration-500 ease-out-soft group-hover:-rotate-45">
                  <ArrowRight size={14} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─────────────────────────── Featured ─────────────────────────── */

function Featured() {
  const items = showcase.featured.map(getProduct).filter((p) => p !== undefined);
  return (
    <section data-area="home_featured" className="container-x pt-10 sm:pt-12">
      <SectionHeader align="lined" title="Featured Products" />
      <ProductGrid items={items} cols="lg:grid-cols-4" />
    </section>
  );
}

/* ─────────────────────────── Sale banner ─────────────────────────── */

function SaleBanner() {
  // the headline uses the biggest real discount in the catalogue
  const best = Math.max(0, ...products.map((p) => discountPercent(p.price, p.compareAt)));
  if (!best) return null;
  return (
    <section data-area="home_sale_banner" className="mx-auto w-full max-w-[88rem] px-3 pt-10 sm:px-4 sm:pt-12">
      <div data-reveal="scale" className="relative isolate grid overflow-hidden rounded-2xl bg-navy-deep text-white lg:min-h-[16.5rem] lg:grid-cols-2">
        <div className="relative h-60 sm:h-72 lg:h-auto">
          <Img
            src={showcase.sale.image}
            alt={showcase.sale.alt}
            sizes="(min-width: 1024px) 44rem, 100vw"
            className="absolute inset-0 h-full w-full object-cover [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] lg:[mask-image:linear-gradient(to_right,#000_50%,transparent_96%)]"
          />
        </div>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          <path d="M0,92 C14,72 24,50 34,4" fill="none" stroke="#c99a4c" strokeOpacity=".75" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="max-lg:hidden" />
          <path d="M100,58 C93,76 86,88 74,100" fill="none" stroke="#c99a4c" strokeOpacity=".85" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M100,40 C90,70 80,88 64,100 L100,100 Z" fill="#14264a" fillOpacity=".6" />
        </svg>
        <div className="relative flex flex-col justify-center px-6 pb-9 sm:px-10 lg:py-10 lg:pl-6 lg:pr-12">
          <p className="text-lg font-semibold text-gold-light sm:text-xl">Limited Time Offer</p>
          <h2 className="mt-1 font-display text-[2.35rem] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-5xl">Get up to {best}% Off</h2>
          <p className="mt-1.5 text-lg text-white/85 sm:text-xl">On selected watches</p>
          <Link href="/collections/sale" className="btn btn-primary group mt-6 self-start">
            Shop the Sale <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Why choose ─────────────────────────── */

function WhyChoose() {
  return (
    <section data-area="home_why_choose" className="container-x pt-12 sm:pt-14">
      <SectionHeader align="lined" title={`Why Choose ${site.name}?`} />
      <ul className="grid grid-cols-2 gap-y-9 lg:grid-cols-4">
        {perks.map(({ Icon, title, text }) => (
          <li key={title} data-reveal className="flex flex-col items-center px-3 text-center even:border-l even:border-line lg:not-first:border-l lg:not-first:border-line">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-cloud text-navy">
              <Icon size={26} />
            </span>
            <h3 className="mt-3 text-[0.9375rem] font-bold">{title}</h3>
            <p className="mt-0.5 text-[0.8125rem] text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─────────────────────────── Newsletter ─────────────────────────── */

function Newsletter() {
  return (
    <section data-area="home_newsletter" className="mx-auto w-full max-w-[88rem] px-3 pb-10 pt-10 sm:px-4 sm:pb-12 sm:pt-12">
      <div data-reveal className="relative isolate overflow-hidden rounded-2xl bg-navy-deep px-6 py-8 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:py-7">
        <div aria-hidden="true" className="absolute inset-y-0 left-[38%] -z-10 hidden w-[30%] opacity-[0.13] lg:block">
          <Img src={showcase.newsletter} alt="" sizes="30vw" className="h-full w-full object-cover grayscale [mask-image:radial-gradient(closest-side,#000,transparent)]" />
        </div>
        <div className="flex items-center gap-5">
          <MailIcon size={46} strokeWidth={1.3} className="hidden shrink-0 text-gold sm:block" />
          <div>
            <h2 className="text-lg font-bold sm:text-xl">Subscribe to Our Newsletter</h2>
            <p className="mt-1 text-sm text-white/75">Get the latest updates and exclusive offers.</p>
          </div>
        </div>
        <div className="mt-6 lg:mt-0">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
