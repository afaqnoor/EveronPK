/**
 * Everon store settings, all in one place.
 * Values marked TODO are placeholders that must be replaced before launch.
 */
export const site = {
  name: "Everon",
  wordmark: { main: "EVERON", suffix: "pk" },
  domain: "everonpk.com",
  url: "https://everonpk.com",
  tagline: "Elevate your everyday edge",
  description:
    "Everon: modern watches for men and women, delivered across Pakistan with Cash on Delivery. Order online or on WhatsApp.",

  // TODO: replace with the real WhatsApp Business number, digits only, country code first (92…).
  whatsapp: "920000000000",
  whatsappDisplay: "+92 3XX XXXXXXX",
  // TODO: replace with the real contact email once the domain is set up.
  email: "hello@everonpk.com",
  // TODO: set opening hours.
  hours: "Mon–Sat, 11am – 8pm",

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
  },

  // TODO: confirm the exchange window and warranty terms.
  returns: { days: 7 },
  warranty: "6-month movement warranty",

  payments: [
    { id: "cod", label: "Cash on Delivery", note: "Pay when your parcel arrives" },
    { id: "bank", label: "Bank transfer", note: "Account details sent on WhatsApp" },
    { id: "jazzcash", label: "JazzCash", note: "Account details sent on WhatsApp" },
    { id: "easypaisa", label: "Easypaisa", note: "Account details sent on WhatsApp" },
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

export const nav = [
  { href: "/collections/men", label: "Men" },
  { href: "/collections/women", label: "Women" },
  { href: "/collections/couple", label: "Couple Sets" },
  { href: "/collections/new-arrivals", label: "New Arrivals" },
  { href: "/shop", label: "Shop All" },
] as const;
