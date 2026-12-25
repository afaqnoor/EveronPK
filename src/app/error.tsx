"use client";

import Link from "next/link";
import { useEffect } from "react";
import { generalEnquiry } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/Icons";

/** Shown if something on a page crashes, instead of a blank screen. (A crash in the layout itself shows global-error.tsx.) */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  // Keep the cause in the browser console, so a crash a customer reports can be traced.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow eyebrow-plain">Something went wrong</p>
      <h1 className="display mt-4 max-w-2xl text-4xl sm:text-5xl">Sorry, this page didn&apos;t load properly.</h1>
      <p className="mt-4 max-w-md text-ink-soft">Please try again. If it keeps happening, message us and we&apos;ll take your order on WhatsApp.</p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => retry()} className="btn btn-primary">
          Try again
        </button>
        <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
          <WhatsAppIcon size={20} /> Order on WhatsApp
        </a>
        <Link href="/" className="btn btn-outline">
          Homepage
        </Link>
      </div>
    </section>
  );
}
