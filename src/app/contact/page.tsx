import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { site } from "@/config/site";
import { generalEnquiry } from "@/lib/whatsapp";
import { PageHeader } from "@/components/Section";
import { ClockIcon, MailIcon, WhatsAppIcon } from "@/components/Icons";
import { SocialCards } from "@/components/Social";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = pageMeta({
  title: "Contact us",
  description: "Questions about a watch or an order? Message Everon on WhatsApp or email us.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact *us*"
        current={{ href: "/contact", label: "Contact us" }}
        intro="The fastest way to reach us is WhatsApp. Ask about a watch, check your order, or get help choosing a gift."
        crumbs={[{ href: "/", label: "Home" }]}
      />
      <section className="container-x grid gap-8 py-10 sm:py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="space-y-4">
          <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-3xl bg-wa p-5 text-white sm:p-6 transition-[background-color,transform] duration-500 ease-out-soft hover:-translate-y-1 hover:bg-[#0b6233]">
            <WhatsAppIcon size={36} />
            <span>
              <span className="block text-sm text-white/90">WhatsApp, open 24/7 (fastest)</span>
              <span className="block font-display text-xl font-bold">{site.whatsappDisplay}</span>
            </span>
          </a>
          <a href={`mailto:${site.email}`} className="flex items-center gap-4 rounded-2xl border border-line p-5 transition-colors hover:border-ink sm:p-6">
            <MailIcon size={28} className="text-gold-deep" />
            <span>
              <span className="block text-sm text-muted">Email</span>
              <span className="block font-semibold">{site.email}</span>
            </span>
          </a>
          <div className="flex items-center gap-4 rounded-2xl border border-line p-5 sm:p-6">
            <ClockIcon size={28} className="text-gold-deep" />
            <span className="flex-1">
              <span className="block text-sm text-muted">Support hours</span>
              <span className="block font-semibold">{site.hours}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-wa/10 px-2.5 py-1 text-xs font-bold text-wa">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-wa-bright opacity-60 motion-reduce:hidden" />
                <span className="relative h-2 w-2 rounded-full bg-wa-bright" />
              </span>
              Online
            </span>
          </div>
          <div className="pt-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Follow us</h2>
            <SocialCards className="mt-3" />
          </div>
        </div>
        <div className="rounded-3xl border border-line p-5 sm:p-8">
          <h2 className="font-display text-xl font-bold">Send us a message</h2>
          <p className="mt-1 text-sm text-muted">Your message opens in WhatsApp so we can reply straight away.</p>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
