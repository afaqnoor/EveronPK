import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { PageHeader } from "@/components/Section";
import { Swoosh } from "@/components/Swoosh";
import { ArrowRight, BagIcon, CashIcon, ChatIcon, HeadsetIcon, ShieldIcon, TruckIcon, WhatsAppIcon } from "@/components/Icons";
import { SplitWords } from "@/components/SplitWords";
import { Img } from "@/components/Img";
import { categories, products, showcase } from "@/data/products";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { generalEnquiry } from "@/lib/whatsapp";

export const metadata: Metadata = pageMeta({
  title: "Our story",
  description: `Everon is a Pakistani online watch store: hand-picked watches for men, women and couples, checked before they ship, with Cash on Delivery and WhatsApp support ${site.hours}.`,
  path: "/about",
});

// Everything below is worked out from the catalogue and the store settings, so it stays true when they change.
const prices = products.map((p) => p.price);
const facts = [
  { value: String(products.length), label: "watches to choose from" },
  { value: `${formatPrice(Math.min(...prices))}+`, label: "honest prices, no hidden charges" },
  { value: String(Object.keys(categories).length), label: "collections: men, women & couple sets" },
  { value: "24/7", label: "WhatsApp support, a real person" },
];

const steps = [
  { Icon: BagIcon, title: "Choose your watch", text: "Browse the collection, zoom into every photo and add your favourite to the cart." },
  {
    Icon: ChatIcon,
    title: "Order on the site or WhatsApp",
    text: "Fill in your address at checkout, or message us directly. We confirm every order on WhatsApp before it leaves.",
  },
  {
    Icon: TruckIcon,
    title: "Pay the way you like",
    text: `Pay the rider in cash when it arrives, or in advance with Easypaisa. Delivery takes ${site.shipping.days}.`,
  },
];

const promises = [
  { Icon: CashIcon, title: "Cash on Delivery", text: "All over Pakistan. You pay only when the parcel is in your hands." },
  { Icon: ShieldIcon, title: "Checked before it ships", text: "Every watch is looked over, set and packed in a gift box before dispatch." },
  {
    Icon: TruckIcon,
    title: "Damaged or wrong? Replaced free",
    text: `Tell us within ${site.damaged.reportWithinHours} hours of delivery and we send the right one at no cost to you.`,
  },
  { Icon: HeadsetIcon, title: `WhatsApp ${site.hours}`, text: "Questions before you buy or help after: a real person replies, day or night." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="Our story" title="Everyday style, *within* reach" crumbs={[{ href: "/", label: "Home" }]} current={{ href: "/about", label: "Our story" }} />

      <section className="container-x grid items-center gap-10 py-10 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="prose-everon max-w-xl">
          <p className="text-lg">
            Everon started with a simple frustration: a good-looking watch was either far too expensive, or impossible to trust when you ordered it
            online.
          </p>
          <p>
            So we set out to be the store we wanted to buy from. We hand-pick every watch in the collection, for men, for women and as matching
            couple sets, and choose designs that look sharp every day, not only on special occasions. Then we price them honestly, with no hidden
            charges at checkout.
          </p>
          <p>
            We know that buying online in Pakistan means trusting the seller. That&apos;s why every order can be paid in cash on delivery, every
            watch is checked before it ships, and a real person answers on WhatsApp, {site.hours}, before and after you buy.
          </p>
          <h2>Where we&apos;re going</h2>
          <p>
            Watches are just the beginning. Everon is growing into a lifestyle label, and the promise stays the same: things you&apos;ll wear every
            day, at prices that make sense.
          </p>
        </div>
        <div data-reveal="clip" className="grain relative isolate overflow-hidden rounded-[1.75rem] bg-night">
          <Swoosh id="about" className="absolute -left-16 bottom-10 -z-10 w-[150%] max-w-none opacity-25" />
          <div data-parallax="5">
            <Img src={showcase.about.image} alt={showcase.about.alt} sizes="(min-width: 1024px) 560px, 100vw" priority className="relative aspect-square w-full scale-[1.08] object-cover" />
          </div>
        </div>
      </section>

      {/* the store in numbers */}
      <section className="bg-navy-deep text-white">
        <dl className="container-x grid grid-cols-2 gap-x-6 gap-y-8 py-12 sm:py-14 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} data-reveal className="text-center lg:text-left">
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block font-display text-3xl font-bold text-gold-light sm:text-4xl">{f.value}</span>
                <span className="mt-1.5 block text-sm text-white/75">{f.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* how ordering works */}
      <section className="container-x py-14 sm:py-20">
        <p data-reveal className="text-center">
          <span className="eyebrow">How it works</span>
        </p>
        <h2 data-reveal="words" className="display mt-3 text-center text-3xl sm:text-4xl">
          <SplitWords text="Ordering is *simple*" />
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ Icon, title, text }, i) => (
            <li key={title} data-reveal className="relative rounded-3xl border border-line bg-white p-6 sm:p-7">
              <span className="absolute right-6 top-5 font-display text-5xl font-bold text-line" aria-hidden="true">
                {i + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-white">
                <Icon size={22} />
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* what we promise */}
      <section className="border-y border-line bg-mist">
        <div className="container-x py-14 sm:py-20">
          <p data-reveal className="text-center">
            <span className="eyebrow">Our promise</span>
          </p>
          <h2 data-reveal="words" className="display mt-3 text-center text-3xl sm:text-4xl">
            <SplitWords text="Shop with *peace of mind*" />
          </h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map(({ Icon, title, text }) => (
              <li key={title} data-reveal className="rounded-3xl bg-white p-6 shadow-[0_14px_34px_-26px_rgb(15_26_46/0.35)]">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-gold-deep">
                  <Icon size={21} />
                </span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
          <p data-reveal className="mt-8 text-center text-sm text-ink-soft">
            Read more:{" "}
            <Link href="/policies/shipping" className="font-semibold underline underline-offset-4 hover:text-gold-deep">
              Delivery information
            </Link>{" "}
            ·{" "}
            <Link href="/policies/returns" className="font-semibold underline underline-offset-4 hover:text-gold-deep">
              Damaged or wrong items
            </Link>{" "}
            ·{" "}
            <Link href="/faq" className="font-semibold underline underline-offset-4 hover:text-gold-deep">
              FAQs
            </Link>
          </p>
        </div>
      </section>

      <section className="container-x py-12 text-center sm:py-20">
        <h2 data-reveal="words" className="display text-[2.15rem] sm:text-5xl">
          <SplitWords text="Find the one you'll wear *every* day" />
        </h2>
        <div data-reveal className="mt-8 flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
          <Link href="/collections/men" className="btn btn-dark">
            Shop men <ArrowRight size={18} />
          </Link>
          <Link href="/collections/women" className="btn btn-outline">
            Shop women <ArrowRight size={18} />
          </Link>
          <Link href="/collections/couple" className="btn btn-outline">
            Couple sets <ArrowRight size={18} />
          </Link>
        </div>
        <p data-reveal className="mt-6 text-sm text-muted">
          Not sure which one?{" "}
          <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-wa hover:underline">
            <WhatsAppIcon size={16} /> Ask us on WhatsApp
          </a>
        </p>
      </section>
    </>
  );
}
