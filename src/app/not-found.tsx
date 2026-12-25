import type { Metadata } from "next";
import Link from "next/link";
import { Swoosh } from "@/components/Swoosh";
import { SplitWords } from "@/components/SplitWords";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <Swoosh id="nf" className="intro-fade absolute left-1/2 top-1/2 -z-10 w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-10" />
      <div className="container-x flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <p className="eyebrow eyebrow-plain intro-up">Error 404</p>
        <h1 className="intro headline mt-4 max-w-3xl text-4xl sm:text-6xl">
          <SplitWords text="This page has run out of *time*." />
        </h1>
        <p className="intro-up mt-4 max-w-md text-ink-soft [--d:300ms]">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back on track.
        </p>
        <div className="intro-up mt-9 flex flex-col gap-3 [--d:400ms] sm:flex-row">
          <Link href="/" className="btn btn-primary">
            Go to homepage
          </Link>
          <Link href="/shop" className="btn btn-outline">
            Shop watches
          </Link>
        </div>
      </div>
    </section>
  );
}
