import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { faqs } from "@/data/faq";
import { getProduct, products } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { generalEnquiry, waLink } from "@/lib/whatsapp";
import { ProductGrid } from "@/components/ProductCard";
import { FaqList, SectionHeader, TrustBar } from "@/components/Section";
import { Swoosh } from "@/components/Swoosh";
import { ArrowRight, CheckIcon, GiftIcon, SparkIcon, WhatsAppIcon } from "@/components/Icons";

const fromPrice = Math.min(...products.map((p) => p.price));

export default function HomePage() {
  const bestsellers = products.filter((p) => p.badges.includes("bestseller")).slice(0, 4);
  const newest = [...products].sort((a, b) => b.addedOn.localeCompare(a.addedOn)).slice(0, 4);

  return (
    <>
      <Hero />

      <section aria-label="Why shop with Everon" className="border-b border-line">
        <div className="container-x py-8 sm:py-10">
          <TrustBar />
        </div>
      </section>

      <Categories />

      <section className="container-x py-14 sm:py-20">
        <SectionHeader eyebrow="Trending now" title="Our bestsellers" link={{ href: "/collections/bestsellers", label: "View all" }} />
        <ProductGrid items={bestsellers} />
      </section>

      <BrandStory />

      <section className="container-x py-14 sm:py-20">
        <SectionHeader eyebrow="Just landed" title="New arrivals" link={{ href: "/collections/new-arrivals", label: "View all" }} />
        <ProductGrid items={newest} />
      </section>

      <HowToOrder />

      <ComingSoon />

      <section className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <p className="eyebrow">Good to know</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Questions, answered</h2>
          <p className="mt-3 max-w-md text-ink-soft">
            Can&apos;t find what you need? Our team replies on WhatsApp, usually within the hour during {site.hours}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
              <WhatsAppIcon size={20} /> Ask on WhatsApp
            </a>
            <Link href="/faq" className="btn btn-outline">
              All FAQs
            </Link>
          </div>
        </div>
        <FaqList items={faqs.filter((f) => f.home)} />
      </section>
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-night text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_75%_45%,rgb(31_91_255/0.45),transparent_70%),linear-gradient(135deg,#0b1124_0%,#121a33_50%,#1b1f24_100%)]"
      />
      <Swoosh id="hero" className="pointer-events-none absolute -bottom-10 left-1/2 -z-10 w-[1400px] max-w-none -translate-x-1/2 opacity-[0.18] sm:-bottom-24" />

      <div className="container-x grid items-center gap-6 pb-12 pt-12 sm:pb-16 lg:min-h-[36rem] lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-16">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-white/85">
            <SparkIcon size={14} className="text-blue-light" /> New season collection
          </p>
          <h1 className="mt-5 font-display text-[2.5rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Elevate your <span className="bg-gradient-to-r from-blue-light to-chrome bg-clip-text text-transparent">everyday</span> edge.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
            Modern watches for men and women from {formatPrice(fromPrice)}, delivered with Cash on Delivery anywhere in Pakistan.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="btn btn-primary">
              Shop the collection <ArrowRight size={18} />
            </Link>
            <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
              <WhatsAppIcon size={20} /> Order on WhatsApp
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
            {["Cash on Delivery", `${site.returns.days}-day exchange`, "Warranty included"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <CheckIcon size={16} className="text-blue-light" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[28rem] lg:max-w-[34rem]">
          <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-blue/30 blur-3xl" />
          <Image
            src="/products/atlas-chrono-1.svg"
            alt="Everon Atlas Chronograph with a navy dial and steel bracelet"
            width={700}
            height={700}
            priority
            className="absolute left-0 top-0 w-[82%] drop-shadow-2xl"
          />
          <Image
            src="/products/aurora-1.svg"
            alt="Everon Aurora in rose gold"
            width={700}
            height={700}
            priority
            className="absolute bottom-0 right-0 w-[52%]"
          />
          <Link
            href="/product/atlas-chrono"
            className="absolute bottom-[8%] left-0 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-md transition-colors hover:bg-white/15 sm:left-[4%]"
          >
            <span className="block text-xs text-white/70">Bestseller</span>
            <span className="block text-sm font-semibold">Atlas Chronograph</span>
            <span className="block text-sm font-bold text-blue-light">{formatPrice(getProduct("atlas-chrono")!.price)}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const tiles = [
    { href: "/collections/men", title: "Men", sub: "Steel, leather & sport", img: "/products/meridian-1.svg", cls: "bg-graphite text-white", sublight: true },
    { href: "/collections/women", title: "Women", sub: "Rose gold, crystals & mesh", img: "/products/lumiere-1.svg", cls: "bg-[#F6E7E1] text-ink" },
    { href: "/collections/couple", title: "Couple sets", sub: "Two watches, one gift box", img: "/products/together-set-1.svg", cls: "bg-sand text-ink" },
  ];
  return (
    <section className="container-x pt-14 sm:pt-20">
      <SectionHeader eyebrow="Shop by category" title="Find your Everon" />
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className={`group relative flex aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[4/5] ${t.cls}`}>
            <Image
              src={t.img}
              alt=""
              width={700}
              height={700}
              className="absolute -right-[8%] bottom-[-6%] w-[78%] transition-transform duration-500 ease-out-soft group-hover:scale-105 sm:bottom-[-4%] sm:right-[-14%] sm:w-[105%]"
            />
            <div className="relative z-10 flex flex-col p-6 sm:p-7">
              <h3 className="font-display text-2xl font-extrabold">{t.title}</h3>
              <p className={`mt-1 text-sm ${t.sublight ? "text-white/70" : "text-ink-soft"}`}>{t.sub}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                Shop now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function BrandStory() {
  const points = [
    ["Designed by Everon", "Our own label, with the Everon mark on every dial, box and tag."],
    ["Checked before dispatch", "Every watch is inspected and set to time before it leaves us."],
    ["Real people on WhatsApp", "Ask anything before you buy, and get help after you do."],
  ];
  return (
    <section className="bg-mist">
      <div className="container-x grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div className="relative overflow-hidden rounded-3xl bg-graphite">
          <Swoosh id="story" className="absolute -left-10 bottom-6 w-[140%] max-w-none opacity-25" />
          <Image src="/products/heritage-2.svg" alt="Close-up of the Everon Heritage dial" width={700} height={700} className="relative aspect-square w-full object-contain p-6" />
        </div>
        <div>
          <p className="eyebrow">The Everon idea</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Made for every day.
            <br />
            Priced for everyone.
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-soft">
            We started Everon because a good watch shouldn&apos;t be a luxury. Clean designs, honest prices and service you can reach on
            WhatsApp: that&apos;s the whole idea.
          </p>
          <ul className="mt-8 space-y-5">
            {points.map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue text-white">
                  <CheckIcon size={16} />
                </span>
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="block text-ink-soft">{d}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href="/about" className="btn btn-dark mt-8">
            Our story
          </Link>
        </div>
      </div>
    </section>
  );
}

function HowToOrder() {
  const steps = [
    ["Choose your watch", "Browse the collection and add your favourite to the cart, or send us a screenshot on WhatsApp."],
    ["Confirm on WhatsApp", "Checkout sends your order to us on WhatsApp. We confirm the details and the delivery time."],
    ["Pay on delivery", "Your watch arrives in an Everon gift box. Pay cash to the rider, or by bank transfer if you prefer."],
  ];
  return (
    <section className="relative isolate overflow-hidden bg-night py-14 text-white sm:py-20">
      <Swoosh id="how" className="absolute -right-40 top-0 -z-10 w-[900px] max-w-none opacity-10" />
      <div className="container-x">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="eyebrow !text-blue-light">Simple ordering</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Order in three easy steps</h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {steps.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
              <span className="font-display text-4xl font-extrabold text-blue-light">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-white/70">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <a
            href={waLink("Hi Everon! I'd like to place an order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-wa"
          >
            <WhatsAppIcon size={20} /> Start an order on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

function ComingSoon() {
  const items = [
    ["Fragrances", "Signature scents for him and her"],
    ["Clothing", "Everyday essentials, Everon-made"],
    ["Accessories", "Wallets, belts and more"],
  ];
  return (
    <section className="container-x pt-14 sm:pt-20">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-blue-tint via-white to-mist p-8 sm:p-12">
        <Swoosh id="soon" className="absolute -right-24 -top-10 w-[620px] max-w-none opacity-[0.12]" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <p className="eyebrow">Coming soon</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">More than watches</h2>
            <p className="mt-3 max-w-md text-ink-soft">
              Everon is growing into a full lifestyle label. Want to hear first when new categories launch?
            </p>
            <a
              href={waLink("Hi Everon! Please let me know when new categories launch.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-dark mt-6"
            >
              <GiftIcon size={18} /> Notify me on WhatsApp
            </a>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {items.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-white/80 p-5 backdrop-blur">
                <span className="rounded-md bg-blue-tint px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wide text-blue">Soon</span>
                <h3 className="mt-3 font-display text-lg font-bold">{t}</h3>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
