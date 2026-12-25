import Link from "next/link";
import { site } from "@/config/site";
import { waLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { SocialLinks } from "./Social";
import { MailIcon, MapPinIcon, WhatsAppIcon } from "./Icons";

const columns = [
  {
    title: "Quick Links",
    links: [
      ["/", "Home"],
      ["/shop", "Shop"],
      ["/about", "About"],
      ["/contact", "Contact"],
    ],
  },
  {
    title: "Customer Care",
    links: [
      ["/faq", "FAQs"],
      ["/policies/shipping", "Delivery info"],
      ["/policies/returns", "Damaged or wrong item"],
      [waLink("Hi Everon! I'd like to track my order. My order reference is: "), "Track your order"],
      ["/contact", "Support"],
    ],
  },
] as const;

const linkClass = "link-line text-[0.9375rem] text-white/80 transition-colors hover:text-white";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-navy-deep text-white">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 pb-12 pt-14 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr] lg:gap-x-8 lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <Logo tone="light" markClassName="h-9" textClassName="text-[1.75rem]" />
          <p className="mt-2 text-sm text-white/70">{site.tagline}</p>
          <p className="mt-7 text-xs font-bold uppercase tracking-[0.14em] text-white/60">Follow us</p>
          <SocialLinks className="mt-3" />
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-base font-bold">{col.title}</h2>
            <ul className="mt-4 space-y-3">
              {col.links.map(([href, label]) => (
                <li key={label}>
                  {href.startsWith("http") ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {label}
                    </a>
                  ) : (
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <h2 className="text-base font-bold">Contact Us</h2>
          <ul className="mt-4 space-y-3.5 text-[0.9375rem] text-white/80">
            <li>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 hover:text-white">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-white transition-colors group-hover:bg-wa-bright">
                  <WhatsAppIcon size={17} />
                </span>
                <span>
                  <span className="block">{site.whatsappDisplay}</span>
                  <span className="block text-xs text-white/60">WhatsApp, open 24/7</span>
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="group inline-flex items-center gap-3 hover:text-white">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-white transition-colors group-hover:bg-white/15">
                  <MailIcon size={17} />
                </span>
                {site.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-white">
                <MapPinIcon size={17} />
              </span>
              Delivering all over Pakistan
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-[0.8125rem] text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} EVERON. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-3">
            <Link href="/policies/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="h-3.5 w-px bg-white/30" />
            <Link href="/policies/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true" className="h-3.5 w-px bg-white/30" />
            <Link href="/policies/returns" className="hover:text-white">
              Damaged Items
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
