import Link from "next/link";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { TruckIcon } from "./Icons";
import { SocialLinks } from "./Social";

/** Thin navy bar above the header: delivery offer on the left, help links and socials on the right. */
export function AnnouncementBar() {
  return (
    <div className="border-b border-white/35 bg-navy-deep text-white">
      <div className="container-x topbar-x flex h-9 items-center justify-center gap-6 text-[0.8125rem] font-medium sm:justify-between lg:h-[clamp(2rem,3.125vw,2.875rem)] lg:text-[clamp(0.8125rem,1.05vw,0.9375rem)]">
        <p className="inline-flex items-center gap-2.5">
          <TruckIcon strokeWidth={1.9} className="size-[1.125rem] lg:size-[1.3em]" />
          Free delivery on orders of {formatPrice(site.shipping.freeOver)} or more
        </p>
        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/faq" className="transition-colors hover:text-gold-light">
            FAQs
          </Link>
          <span aria-hidden="true" className="h-[1.05em] w-px bg-white/70" />
          <Link href="/contact" className="transition-colors hover:text-gold-light">
            Contact
          </Link>
          <span aria-hidden="true" className="ml-1 h-[1.05em] w-px bg-white/70" />
          <SocialLinks size="sm" />
        </div>
      </div>
    </div>
  );
}
