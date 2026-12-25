/**
 * Shop events for Google Analytics 4 and the Meta Pixel.
 * Does nothing until the IDs are filled in (site.analytics in src/config/site.ts).
 */
type Fn = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Fn;
    fbq?: Fn;
  }
}

/**
 * The IDs from site.analytics, each checked against its known format. They are written into inline
 * scripts, so anything else (a typo, a pasted snippet, stray quotes) is dropped rather than run;
 * tests/config.test.ts fails the build's test run if a configured ID would be dropped.
 */
export function analyticsIds(config: { ga4: string; metaPixel: string }) {
  const ga4 = config.ga4.trim();
  const metaPixel = config.metaPixel.trim();
  return {
    ga4: /^G-[A-Z0-9]{4,20}$/.test(ga4) ? ga4 : "",
    metaPixel: /^\d{5,20}$/.test(metaPixel) ? metaPixel : "",
  };
}

type Item = { id: string; name: string; price: number; quantity: number };
type Event = "add_to_cart" | "begin_checkout" | "generate_lead" | "contact";

const META_NAME: Record<Event, string> = {
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  generate_lead: "Lead",
  contact: "Contact",
};

export function track(event: Event, data: { value?: number; items?: Item[] } = {}) {
  if (typeof window === "undefined") return;
  const { value, items } = data;
  window.gtag?.("event", event, {
    currency: "PKR",
    value,
    items: items?.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
  });
  window.fbq?.("track", META_NAME[event], {
    currency: "PKR",
    value,
    content_type: "product",
    content_ids: items?.map((i) => i.id),
  });
}
