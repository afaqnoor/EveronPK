import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";

export function AnnouncementBar() {
  return (
    <div className="bg-blue text-white">
      <div className="container-x flex h-9 items-center justify-center gap-6 text-[0.8125rem] font-medium">
        <p>Cash on Delivery all over Pakistan</p>
        <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-white/60 sm:block" />
        <p className="hidden sm:block">Free delivery on orders over {formatPrice(site.shipping.freeOver)}</p>
        <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-white/60 md:block" />
        <p className="hidden md:block">{site.returns.days}-day easy exchange</p>
      </div>
    </div>
  );
}
