import Link from "next/link";
import { site } from "@/config/site";
import { generalEnquiry } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { FacebookIcon, InstagramIcon, MailIcon, TikTokIcon, WhatsAppIcon } from "./Icons";

const columns = [
  {
    title: "Shop",
    links: [
      ["/collections/men", "Men's watches"],
      ["/collections/women", "Women's watches"],
      ["/collections/couple", "Couple sets"],
      ["/collections/new-arrivals", "New arrivals"],
      ["/collections/sale", "On sale"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/faq", "FAQs"],
      ["/policies/shipping", "Delivery information"],
      ["/policies/returns", "Exchanges & returns"],
      ["/contact", "Contact us"],
    ],
  },
  {
    title: "Everon",
    links: [
      ["/about", "Our story"],
      ["/policies/privacy", "Privacy policy"],
      ["/policies/terms", "Terms of service"],
    ],
  },
] as const;

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-night text-white">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-16">
        <div className="max-w-sm">
          <Logo tone="light" markClassName="h-8" textClassName="text-2xl" />
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Modern watches for men and women, delivered across Pakistan with Cash on Delivery. Questions? We reply on WhatsApp.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="btn btn-wa min-h-11 px-4 text-sm">
              <WhatsAppIcon size={18} /> {site.whatsappDisplay}
            </a>
          </div>
          <a href={`mailto:${site.email}`} className="mt-4 inline-flex items-center gap-2 text-sm text-white/75 hover:text-white">
            <MailIcon size={18} /> {site.email}
          </a>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/65 transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2" aria-label="Payment methods">
            {site.payments.map((p) => (
              <span key={p.id} className="rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-white/80">
                {p.label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {[
              [site.social.instagram, "Instagram", InstagramIcon],
              [site.social.facebook, "Facebook", FacebookIcon],
              [site.social.tiktok, "TikTok", TikTokIcon],
            ].map(([href, label, Icon]) => {
              const I = Icon as typeof InstagramIcon;
              return (
                <a
                  key={label as string}
                  href={href as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Everon on ${label}`}
                  className="grid h-11 w-11 place-items-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <I size={20} />
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <div className="bg-blue">
        <div className="container-x flex flex-col items-center justify-between gap-1 py-3 text-xs text-white/90 sm:flex-row">
          <p>© {year} Everon · {site.domain}</p>
          <p>Made for Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
