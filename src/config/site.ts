import { hasSale } from "@/data/products";

/**
 * Everon store settings, all in one place.
 * Values marked TODO are placeholders that must be replaced before launch.
 */

/**
 * Test copies: `npm run build:preview` sets NEXT_PUBLIC_PREVIEW_URL, which builds the site for that
 * address instead of everonpk.com and hides it from search engines (see scripts/build-preview.mjs).
 */
const previewUrl = process.env.NEXT_PUBLIC_PREVIEW_URL?.replace(/\/+$/, "") || "";

export const site = {
  name: "Everon",
  wordmark: { main: "EVERON", suffix: "pk" },
  domain: "everonpk.com",
  url: previewUrl || "https://everonpk.com",
  /** True for a hidden test copy of the store (not the live site). */
  preview: Boolean(previewUrl),
  tagline: "Elevate your everyday edge",
  description:
    "Everon: modern watches for men and women, delivered across Pakistan with Cash on Delivery. Order online or on WhatsApp.",

  // WhatsApp Business number: digits only, country code first (0333 5885332 → 923335885332).
  whatsapp: "923335885332",
  whatsappDisplay: "+92 333 5885332",
  // Contact and feedback email (from 29 Dec 2026). Shown on the Contact page, footer and policies.
  email: "afaqnoor.dev@gmail.com",
  // WhatsApp support is open round the clock.
  hours: "24/7, every day",

  social: {
    // TODO: replace with the real profile links once the handles are registered.
    instagram: "https://instagram.com/everonpk",
    facebook: "https://facebook.com/everonpk",
    tiktok: "https://tiktok.com/@everonpk",
  },

  // TODO: confirm delivery charges and timelines with the courier.
  shipping: {
    fee: 250,
    freeOver: 3000,
    days: "2–5 working days",
    majorCitiesDays: "2–3 working days",
    // same timeline as numbers, used in search-engine data (structured data)
    minDays: 2,
    maxDays: 5,
  },

  // Damaged or wrong items (decided 2026-12-11): replaced free of charge if reported in time.
  // There are no change-of-mind returns (decided 2026-12-05). Used by /policies/returns/, the FAQ,
  // product pages, checkout and the search-engine data.
  damaged: {
    reportWithinHours: 24, // from delivery
  },

  // Analytics and search tools. Leave a value empty to switch that tool off.
  // TODO: add these once the accounts exist (see LAUNCH-CHECKLIST.md).
  analytics: {
    ga4: "" as string, // Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX"
    metaPixel: "" as string, // Meta (Facebook/Instagram) Pixel ID, digits only
    clarity: "" as string, // Microsoft Clarity project ID (heatmaps and session recordings), e.g. "abc123xyz9"
  },
  verification: {
    google: "" as string, // Google Search Console HTML-tag verification code
    bing: "" as string, // Bing Webmaster Tools verification code
  },

  // Advance payment (29 Dec 2026: Easypaisa only, on the same number as WhatsApp).
  easypaisa: { number: "03335885332", display: "0333 5885332" },

  payments: [
    { id: "cod", label: "Cash on Delivery", note: "Pay the rider when your parcel arrives" },
    { id: "easypaisa", label: "Easypaisa", note: "Pay in advance to 0333 5885332" },
  ],
} as const;

export type PaymentId = (typeof site.payments)[number]["id"];

export const cities = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar",
  "Quetta", "Hyderabad", "Gujranwala", "Sialkot", "Sargodha", "Bahawalpur", "Sukkur",
  "Abbottabad", "Mardan", "Gujrat", "Sahiwal", "Sheikhupura", "Rahim Yar Khan",
  "Jhang", "Dera Ghazi Khan", "Larkana", "Mirpur (AJK)", "Muzaffarabad", "Okara",
  "Kasur", "Wah Cantt", "Mansehra", "Gilgit",
] as const;

/** The "Shop" drop-down in the header (and the shop links in the phone menu). On Sale is left out while nothing is on sale. */
export const shopMenu = (
  [
  { href: "/collections/men", label: "Men's Watches" },
  { href: "/collections/women", label: "Women's Watches" },
  { href: "/collections/couple", label: "Couple Sets" },
  { href: "/collections/new-arrivals", label: "New Arrivals" },
  { href: "/collections/bestsellers", label: "Bestsellers" },
  { href: "/collections/sale", label: "On Sale" },
  { href: "/shop", label: "Shop All" },
  ] as const
).filter((l) => hasSale || l.href !== "/collections/sale");

export const nav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop", menu: true },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
