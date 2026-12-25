import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { PageHeader, TrustBar } from "@/components/Section";
import { Swoosh } from "@/components/Swoosh";
import { ArrowRight } from "@/components/Icons";
import { SplitWords } from "@/components/SplitWords";
import { Img } from "@/components/Img";
import { showcase } from "@/data/products";

export const metadata: Metadata = pageMeta({
  title: "Our story",
  description: "Everon is a Pakistani lifestyle label starting with modern watches for men and women: designed simply and priced honestly.",
  path: "/about",
});

// TODO: replace with the founder's real story once provided.
export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="Our story" title="Everyday style, *within* reach" crumbs={[{ href: "/", label: "Home" }]} current={{ href: "/about", label: "Our story" }} />

      <section className="container-x grid items-center gap-10 py-10 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="prose-everon max-w-xl">
          <p className="text-lg">
            Everon began with a simple frustration: a watch that looked good and lasted was either far too expensive or impossible to trust online.
          </p>
          <p>
            So we built the brand we wanted to buy from. Everon designs its own watches, with clean dials, solid cases and straps that feel good,
            and prices them for everyday people, not special occasions only.
          </p>
          <p>
            We know buying online in Pakistan means trusting the seller. That&apos;s why every order can be paid in cash on delivery, every watch
            is checked before it ships, and a real person answers on WhatsApp before and after you buy.
          </p>
          <h2>Where we&apos;re going</h2>
          <p>
            Watches are just the beginning. Everon is growing into a complete lifestyle label, with fragrances, clothing and accessories on the
            way. The promise stays the same: designs you&apos;ll wear every day, at prices that make sense.
          </p>
        </div>
        <div data-reveal="clip" className="grain relative isolate overflow-hidden rounded-[1.75rem] bg-night">
          <Swoosh id="about" className="absolute -left-16 bottom-10 -z-10 w-[150%] max-w-none opacity-25" />
          <div data-parallax="5">
            <Img src={showcase.about.image} alt={showcase.about.alt} sizes="(min-width: 1024px) 560px, 100vw" priority className="relative aspect-square w-full scale-[1.08] object-cover" />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-mist">
        <div className="container-x py-10">
          <TrustBar />
        </div>
      </section>

      <section className="container-x py-12 text-center sm:py-20">
        <h2 data-reveal="words" className="display text-[2.15rem] sm:text-5xl">
          <SplitWords text="Find the one you'll wear *every* day" />
        </h2>
        <div data-reveal className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/collections/men" className="btn btn-dark">
            Shop men <ArrowRight size={18} />
          </Link>
          <Link href="/collections/women" className="btn btn-outline">
            Shop women <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
