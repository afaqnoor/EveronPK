import { cities, site, type PaymentId } from "@/config/site";
import type { CartSummary } from "./cart-lines";
import { formatPrice } from "./format";

/**
 * Checkout rules: the customer form, its checks, and the order message sent on WhatsApp.
 * Plain functions with no React or browser code, so they can be tested (tests/order.test.ts).
 *
 * The prices in the message come from the catalogue built into the site, so a visitor who tampers
 * with the page could send a wrong total: check the total against the price list when confirming.
 */

export type CustomerForm = {
  name: string;
  phone: string;
  email: string;
  city: string;
  otherCity: string;
  address: string;
  payment: PaymentId;
  notes: string;
};
export type FormErrors = Partial<Record<keyof CustomerForm, string>>;

export const blankForm: CustomerForm = { name: "", phone: "", email: "", city: "", otherCity: "", address: "", payment: "cod", notes: "" };

/** Longest value each field accepts. The whole order travels in a WhatsApp link, so it must stay a sensible length. */
export const maxLength: Record<keyof CustomerForm, number> = {
  name: 60,
  phone: 20,
  email: 100,
  city: 40,
  otherCity: 40,
  address: 250,
  payment: 20,
  notes: 300,
};

/** Where the customer's details are remembered in their browser for next time (the privacy policy says so). */
export const SAVED_CUSTOMER_KEY = "everon-customer-v1";

/** Accepts 03xx…, +923xx…, 923xx…, 00923xx… with spaces or dashes. Returns 03xxxxxxxxx or null. */
export function normalisePkMobile(input: string) {
  const digits = input.replace(/[^\d+]/g, "").replace(/^\+/, "");
  const m = digits.match(/^(?:0092|92|0)?(3\d{9})$/);
  return m ? `0${m[1]}` : null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (s: string) => EMAIL.test(s.trim());

export function validateOrder(f: CustomerForm): FormErrors {
  const e: FormErrors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!normalisePkMobile(f.phone)) e.phone = "Enter a Pakistani mobile number, e.g. 0300 1234567.";
  if (f.email.trim() && !isEmail(f.email)) e.email = "That email doesn't look right.";
  if (!f.city) e.city = "Please choose your city.";
  if (f.city === "Other" && f.otherCity.trim().length < 2) e.otherCity = "Please type your city.";
  if (f.address.trim().length < 10) e.address = "Please enter your full address (house, street, area).";
  for (const k of Object.keys(maxLength) as (keyof CustomerForm)[]) {
    if (!e[k] && f[k].length > maxLength[k]) e[k] = `Please keep this under ${maxLength[k]} characters.`;
  }
  return e;
}

/**
 * Brings back the details saved from a previous order. Only text fields are taken, each cut to its
 * limit, so an old or edited value can't break the form. A city no longer in the list becomes "Other".
 * Payment and notes always start fresh.
 */
export function restoreCustomer(raw: unknown): CustomerForm {
  if (!raw || typeof raw !== "object") return blankForm;
  const saved = raw as Record<string, unknown>;
  const text = (k: keyof CustomerForm) => (typeof saved[k] === "string" ? (saved[k] as string).slice(0, maxLength[k]) : "");
  const f: CustomerForm = { ...blankForm, name: text("name"), phone: text("phone"), email: text("email"), city: text("city"), otherCity: text("otherCity"), address: text("address") };
  if (f.city && f.city !== "Other" && !(cities as readonly string[]).includes(f.city)) {
    f.otherCity = f.otherCity || f.city;
    f.city = "Other";
  }
  return f;
}

/** Where the half-filled checkout form is kept, so a refresh doesn't lose it (this browser tab only, cleared once the order is sent). */
export const CHECKOUT_DRAFT_KEY = "everon-checkout-draft-v1";

/** Brings back a half-filled checkout form: like restoreCustomer, plus the payment choice and notes. */
export function restoreDraft(raw: unknown): CustomerForm {
  const f = restoreCustomer(raw);
  if (!raw || typeof raw !== "object") return f;
  const saved = raw as Record<string, unknown>;
  if (site.payments.some((p) => p.id === saved.payment)) f.payment = saved.payment as PaymentId;
  if (typeof saved.notes === "string") f.notes = saved.notes.slice(0, maxLength.notes);
  return f;
}

/** Short order reference, e.g. "EV-K3M9QX": time-based, with a random tail so two orders in the same moment differ. */
export function orderRef(now = Date.now(), random = Math.random) {
  const time = now.toString(36).toUpperCase().slice(-4);
  const tail = Math.floor(random() * 36 * 36)
    .toString(36)
    .toUpperCase()
    .padStart(2, "0");
  return `EV-${time}${tail}`;
}

/** The watches, subtotal, delivery and total, one per line. */
function summaryLines(s: CartSummary) {
  return [
    ...s.items.map((i) => `• ${i.product.name} (${i.product.colour}) × ${i.qty} = ${formatPrice(i.lineTotal)}`),
    ``,
    `Subtotal: ${formatPrice(s.subtotal)}`,
    `Delivery: ${s.delivery === 0 ? "Free" : formatPrice(s.delivery)}`,
    `Total: ${formatPrice(s.total)}`,
  ];
}

/** The full order sent from the checkout. */
export function orderMessage(ref: string, f: CustomerForm, s: CartSummary) {
  const city = f.city === "Other" ? f.otherCity.trim() : f.city;
  const label = site.payments.find((p) => p.id === f.payment)?.label ?? site.payments[0].label;
  const payment = f.payment === "easypaisa" ? `${label} (to ${site.easypaisa.display}, I'll send the payment screenshot here)` : label;
  return [
    `Assalam-o-Alaikum Everon! I'd like to place an order.`,
    ``,
    `Order ref: ${ref}`,
    ...summaryLines(s),
    ``,
    `Name: ${f.name.trim()}`,
    `Phone: ${normalisePkMobile(f.phone) ?? f.phone.trim()}`,
    ...(f.email.trim() ? [`Email: ${f.email.trim()}`] : []),
    `City: ${city}`,
    `Address: ${f.address.trim()}`,
    `Payment: ${payment}`,
    ...(f.notes.trim() ? [`Notes: ${f.notes.trim()}`] : []),
  ].join("\n");
}

/** "Order on WhatsApp instead" on the cart page: the cart, without the customer's details. */
export function cartMessage(s: CartSummary) {
  return [`Hi Everon! I'd like to order:`, ``, ...summaryLines(s)].join("\n");
}
