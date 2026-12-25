import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { faqs } from "@/data/faq";
import { generalEnquiry } from "@/lib/whatsapp";
import { FaqList, PageHeader } from "@/components/Section";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = pageMeta({
  title: "FAQs",
  description: "Answers about Cash on Delivery, delivery charges and times, ordering on WhatsApp, damaged items, tracking and gift boxes at Everon.",
  path: "/faq",
});

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHeader title="Frequently asked *questions*" crumbs={[{ href: "/", label: "Home" }]} current={{ href: "/faq", label: "FAQs" }} />
      <section className="container-x max-w-3xl pb-12 pt-4 sm:pb-16 sm:pt-8">
        <FaqList items={faqs} />
        <p className="mt-6 text-sm text-ink-soft">
          Full details:{" "}
          <Link href="/policies/shipping" className="font-semibold underline underline-offset-4 hover:text-gold-deep">
            Delivery information
          </Link>{" "}
          and{" "}
          <Link href="/policies/returns" className="font-semibold underline underline-offset-4 hover:text-gold-deep">
            Damaged or wrong items
          </Link>
          .
        </p>
        <div className="mt-10 rounded-2xl bg-mist p-6 text-center sm:p-8">
          <p className="font-display text-lg font-bold">Still have a question?</p>
          <p className="mt-1 text-ink-soft">Message us on WhatsApp and a real person will reply.</p>
          <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-5">
            <WhatsAppIcon size={20} /> Chat on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
