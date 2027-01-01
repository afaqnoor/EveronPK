import { hit } from "./stats";

/**
 * Visitor analytics: the store's own (lib/stats.ts, shown in the admin panel) plus Google Analytics 4, Microsoft Clarity and the Meta Pixel.
 * Does nothing until the IDs are filled in (site.analytics in src/config/site.ts).
 *
 * - GA4 counts visitors and pages, and receives every event below (shop events use GA4's own names,
 *   so its e-commerce reports fill in by themselves).
 * - Clarity records heatmaps of every click and scroll, plus session replays; the events below are
 *   added to its recordings so you can filter them (e.g. "sessions where add_to_cart happened").
 * - The Meta Pixel only receives the events its ads use (see META_NAME).
 */
type Fn = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Fn;
    fbq?: Fn;
    clarity?: Fn;
  }
}

/**
 * The IDs from site.analytics, each checked against its known format. They are written into inline
 * scripts, so anything else (a typo, a pasted snippet, stray quotes) is dropped rather than run;
 * tests/config.test.ts fails the build's test run if a configured ID would be dropped.
 */
export function analyticsIds(config: { ga4: string; metaPixel: string; clarity?: string }) {
  const ga4 = config.ga4.trim();
  const metaPixel = config.metaPixel.trim();
  const clarity = (config.clarity ?? "").trim();
  return {
    ga4: /^G-[A-Z0-9]{4,20}$/.test(ga4) ? ga4 : "",
    metaPixel: /^\d{5,20}$/.test(metaPixel) ? metaPixel : "",
    clarity: /^[a-z0-9]{6,20}$/.test(clarity) ? clarity : "",
  };
}

/**
 * Inline script for <head>: sets up GA4 and Clarity's command queues before anything else runs, so
 * events sent while the page is starting (a product view, say) wait for the scripts instead of being
 * lost. The scripts themselves still load later (components/Analytics.tsx). Empty when both are off.
 */
export function analyticsBootScript(config: { ga4: string; metaPixel: string; clarity?: string }) {
  const { ga4, clarity } = analyticsIds(config);
  let js = "";
  if (ga4) js += `window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${ga4}');`;
  if (clarity) js += `window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};`;
  return js;
}

/** Meta Pixel events sent before its script has run; Analytics.tsx replays them once it has. */
export const pendingPixel: unknown[][] = [];

export type Item = { id: string; name: string; price: number; quantity: number; category?: string };

/** Every event the site sends. Shop events use the names GA4 recommends. */
export type EventName =
  // shop
  | "view_item"
  | "select_item"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_payment_info"
  | "checkout_error"
  | "purchase"
  | "generate_lead"
  | "add_to_wishlist"
  | "remove_from_wishlist"
  // finding things
  | "search"
  | "filter"
  | "sort"
  | "gallery_photo"
  // contact and everything else
  | "contact"
  | "sign_up"
  | "ui_click";

/** The Meta Pixel's names for the events its ads optimise for; the rest are not sent to Meta. */
const META_NAME: Partial<Record<EventName, string>> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  add_payment_info: "AddPaymentInfo",
  generate_lead: "Lead",
  add_to_wishlist: "AddToWishlist",
  search: "Search",
  contact: "Contact",
};

export type EventData = {
  value?: number;
  items?: Item[];
  /** Anything else worth knowing, e.g. where on the page it happened. Kept to short strings and numbers. */
  [key: string]: string | number | boolean | Item[] | undefined;
};

export function track(event: EventName, data: EventData = {}) {
  if (typeof window === "undefined") return;
  const { value, items, ...rest } = data;
  const params: Record<string, unknown> = { ...rest };
  if (value !== undefined || items) params.currency = "PKR";
  if (value !== undefined) params.value = value;
  if (items) params.items = items.map((i) => ({ item_id: i.id, item_name: i.name, item_category: i.category, price: i.price, quantity: i.quantity }));
  window.gtag?.("event", event, params);

  // the store's own numbers (admin panel → Visitors): the product, button or search words, and where
  const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
  // (generate_lead is the same moment as purchase, so it isn't counted twice)
  if (event !== "generate_lead") hit(event, {
    label: items?.[0]?.id ?? (str(rest.label) || str(rest.search_term) || str(rest.item_id) || str(rest.sort) || str(rest.category) || str(rest.fields) || str(rest.method)),
    area: str(rest.area) || str(rest.source) || str(rest.item_list_name) || (event === "contact" ? "" : str(rest.method)),
    value,
  });

  // Clarity: the event (to filter recordings by), plus the product or label as a tag
  if (window.clarity) {
    window.clarity("event", event);
    const tag = items?.[0]?.id ?? (typeof rest.label === "string" ? rest.label : undefined);
    if (tag && event !== "ui_click") window.clarity("set", event, tag);
  }

  const meta = META_NAME[event];
  if (meta) {
    const args = ["track", meta, {
      currency: "PKR",
      value,
      content_type: "product",
      content_ids: items?.map((i) => i.id),
      ...(event === "search" && typeof rest.search_term === "string" ? { search_string: rest.search_term } : {}),
    }];
    if (window.fbq) window.fbq(...args);
    else if (pendingPixel.length < 50) pendingPixel.push(args);
  }
}

/** One product as an analytics item. */
export const itemOf = (p: { slug: string; name: string; price: number; category: string }, quantity = 1): Item => ({
  id: p.slug,
  name: p.name,
  price: p.price,
  quantity,
  category: p.category,
});

/**
 * For the click tracker: a short, readable name for what was clicked. An element can name itself
 * with data-track="…"; otherwise its aria-label, then its text.
 */
export function clickLabel(el: { getAttribute(name: string): string | null; textContent: string | null }) {
  const raw = el.getAttribute("data-track") || el.getAttribute("aria-label") || el.textContent || "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 80);
}
