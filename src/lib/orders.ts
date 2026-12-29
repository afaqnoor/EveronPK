import { site } from "@/config/site";
import { parseCartLines, summarise } from "./cart-lines";
import { formatPrice } from "./format";
import { blankForm, maxLength, normalisePkMobile, validateOrder, type CustomerForm, type FormErrors } from "./order";

/**
 * Orders saved by the site (checkout → /api/orders → the Cloudflare D1 database), shared by the
 * server (worker/) and the admin panel (src/app/admin). Plain functions, so they are tested in
 * tests/orders.test.ts.
 */

/** An order's life, in order. "cancelled" and "returned" end it early. */
export const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled", "returned"] as const;
export type Status = (typeof STATUSES)[number];
export const isStatus = (s: unknown): s is Status => typeof s === "string" && (STATUSES as readonly string[]).includes(s);

export const statusLabel: Record<Status, string> = {
  new: "New",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

/** The order reference made at checkout (see orderRef in order.ts). */
export const REF = /^EV-[A-Z0-9]{6}$/;

export type OrderItem = { slug: string; name: string; colour: string; price: number; qty: number; lineTotal: number };

/** A new order, checked and priced by the server. */
export type NewOrder = {
  ref: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  payment: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
};

/** An order as the admin panel sees it. Times are milliseconds since 1970. */
export type Order = NewOrder & {
  status: Status;
  createdAt: number;
  updatedAt: number;
  paid: boolean;
  tracking: string;
  adminNote: string;
  country: string;
};

export type OrderEvent = { at: number; kind: string; detail: string };

/**
 * Reads an order sent by the checkout. Everything is re-checked here, because anyone can send
 * anything to the server: the form goes through the same checks as the checkout, the watches and
 * quantities through the cart's rules, and the prices and delivery charge come from the catalogue,
 * never from what was sent.
 */
export function readOrder(body: unknown): { ok: true; order: NewOrder } | { ok: false; error: "invalid" | "empty" | "spam"; fields?: FormErrors } {
  if (!body || typeof body !== "object") return { ok: false, error: "invalid" };
  const b = body as Record<string, unknown>;
  // a hidden field people never see; bots that fill every field give themselves away
  if (typeof b.website === "string" && b.website.trim()) return { ok: false, error: "spam" };
  if (typeof b.ref !== "string" || !REF.test(b.ref)) return { ok: false, error: "invalid" };

  const raw = (b.form && typeof b.form === "object" ? b.form : {}) as Record<string, unknown>;
  const form = { ...blankForm };
  for (const k of Object.keys(blankForm) as (keyof CustomerForm)[]) {
    if (k === "payment") continue;
    if (typeof raw[k] === "string") form[k] = raw[k].slice(0, maxLength[k] + 1);
  }
  const payment = site.payments.find((p) => p.id === raw.payment);
  if (!payment) return { ok: false, error: "invalid" };
  form.payment = payment.id;
  const fields = validateOrder(form);
  if (Object.keys(fields).length) return { ok: false, error: "invalid", fields };

  const s = summarise(parseCartLines(b.lines));
  if (!s.items.length) return { ok: false, error: "empty" };

  return {
    ok: true,
    order: {
      ref: b.ref,
      name: form.name.trim(),
      phone: normalisePkMobile(form.phone) ?? form.phone.trim(),
      email: form.email.trim(),
      city: form.city === "Other" ? form.otherCity.trim() : form.city,
      address: form.address.trim(),
      payment: payment.label,
      notes: form.notes.trim(),
      items: s.items.map((i) => ({ slug: i.slug, name: i.product.name, colour: i.product.colour, price: i.product.price, qty: i.qty, lineTotal: i.lineTotal })),
      subtotal: s.subtotal,
      delivery: s.delivery,
      total: s.total,
    },
  };
}

/** The order as plain text: for the new-order notification. */
export function orderText(o: NewOrder, adminUrl?: string) {
  return [
    `🛍️ New Everon order ${o.ref}: ${formatPrice(o.total)}`,
    ``,
    ...o.items.map((i) => `• ${i.name} (${i.colour}) × ${i.qty} = ${formatPrice(i.lineTotal)}`),
    `Delivery: ${o.delivery ? formatPrice(o.delivery) : "Free"}`,
    ``,
    `${o.name} · ${o.phone}`,
    `${o.address}, ${o.city}`,
    `Payment: ${o.payment}`,
    ...(o.notes ? [`Notes: ${o.notes}`] : []),
    ...(adminUrl ? [``, `Open: ${adminUrl}`] : []),
  ].join("\n");
}

/** International form of a Pakistani mobile (03xx… → 923xx…), for wa.me links. */
export const waNumber = (phone: string) => (normalisePkMobile(phone) ?? "").replace(/^0/, "92");

/** The WhatsApp message the admin panel offers to send the customer for each status. */
export function customerMessage(o: Pick<Order, "ref" | "name" | "total" | "items" | "payment" | "tracking" | "city" | "address">, status: Status) {
  const first = o.name.split(/\s+/)[0] || o.name;
  const watches = o.items.map((i) => `${i.name} × ${i.qty}`).join(", ");
  const easypaisa = /easypaisa/i.test(o.payment);
  switch (status) {
    case "new":
    case "confirmed":
      return [
        `Assalam-o-Alaikum ${first}! Thank you for your Everon order ${o.ref}.`,
        ``,
        `${watches}`,
        `Total: ${formatPrice(o.total)}`,
        `Delivery to: ${o.address}, ${o.city}`,
        ``,
        easypaisa
          ? `Please send ${formatPrice(o.total)} to Easypaisa ${site.easypaisa.display} and share the screenshot here. We dispatch as soon as it arrives.`
          : `Your order is confirmed. Please keep ${formatPrice(o.total)} ready for the rider (Cash on Delivery).`,
        `Delivery takes ${site.shipping.days}.`,
      ].join("\n");
    case "shipped":
      return [
        `Good news ${first}! Your Everon order ${o.ref} is on its way.`,
        ...(o.tracking ? [`Tracking number: ${o.tracking}`] : []),
        easypaisa ? `` : `Please keep ${formatPrice(o.total)} ready for the rider.`,
      ]
        .filter((l, i, a) => l || i < a.length - 1)
        .join("\n");
    case "delivered":
      return `Hi ${first}, we hope you love your new watch! If anything isn't right, just message us here. Thank you for shopping with Everon.`;
    case "cancelled":
      return `Hi ${first}, your Everon order ${o.ref} has been cancelled. If this is a mistake or you'd like to order again, just reply here.`;
    case "returned":
      return `Hi ${first}, we've received your returned Everon order ${o.ref}. We'll be in touch about the next steps.`;
  }
}

/** Start of "today" in Pakistan time (UTC+5, no daylight saving), as milliseconds. */
export function startOfPkDay(now: number) {
  const offset = 5 * 60 * 60 * 1000;
  return Math.floor((now + offset) / 86_400_000) * 86_400_000 - offset;
}
