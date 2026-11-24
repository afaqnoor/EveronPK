"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { cities, site, type PaymentId } from "@/config/site";
import { cart, summarise, useCartLines, type CartLine } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import { waLink } from "@/lib/whatsapp";
import { ArrowRight, CheckIcon, WhatsAppIcon } from "@/components/Icons";

type Form = {
  name: string;
  phone: string;
  email: string;
  city: string;
  otherCity: string;
  address: string;
  payment: PaymentId;
  notes: string;
};
type Errors = Partial<Record<keyof Form, string>>;

const SAVED_KEY = "everon-customer-v1";
const blank: Form = { name: "", phone: "", email: "", city: "", otherCity: "", address: "", payment: "cod", notes: "" };

function loadSaved(): Form {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    return raw ? { ...blank, ...JSON.parse(raw), payment: "cod", notes: "" } : blank;
  } catch {
    return blank;
  }
}

/** Accepts 03xx…, +923xx…, 923xx…, 00923xx… with spaces or dashes. Returns 03xxxxxxxxx or null. */
export function normalisePkMobile(input: string) {
  const digits = input.replace(/[^\d+]/g, "").replace(/^\+/, "");
  const m = digits.match(/^(?:0092|92|0)?(3\d{9})$/);
  return m ? `0${m[1]}` : null;
}

function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!normalisePkMobile(f.phone)) e.phone = "Enter a Pakistani mobile number, e.g. 0300 1234567.";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "That email doesn't look right.";
  if (!f.city) e.city = "Please choose your city.";
  if (f.city === "Other" && f.otherCity.trim().length < 2) e.otherCity = "Please type your city.";
  if (f.address.trim().length < 10) e.address = "Please enter your full address (house, street, area).";
  return e;
}

function orderRef() {
  const t = Date.now().toString(36).toUpperCase();
  return `EV-${t.slice(-6)}`;
}

function buildMessage(ref: string, f: Form, lines: CartLine[]) {
  const s = summarise(lines);
  const city = f.city === "Other" ? f.otherCity.trim() : f.city;
  const payment = site.payments.find((p) => p.id === f.payment)!.label;
  return [
    `Assalam-o-Alaikum Everon! I'd like to place an order.`,
    ``,
    `Order ref: ${ref}`,
    ...s.items.map((i) => `• ${i.product.name} (${i.product.colour}) × ${i.qty} = ${formatPrice(i.lineTotal)}`),
    ``,
    `Subtotal: ${formatPrice(s.subtotal)}`,
    `Delivery: ${s.delivery === 0 ? "Free" : formatPrice(s.delivery)}`,
    `Total: ${formatPrice(s.total)}`,
    ``,
    `Name: ${f.name.trim()}`,
    `Phone: ${normalisePkMobile(f.phone)}`,
    ...(f.email.trim() ? [`Email: ${f.email.trim()}`] : []),
    `City: ${city}`,
    `Address: ${f.address.trim()}`,
    `Payment: ${payment}`,
    ...(f.notes.trim() ? [`Notes: ${f.notes.trim()}`] : []),
  ].join("\n");
}

export function CheckoutForm() {
  const hydrated = useHydrated();
  const lines = useCartLines();
  const [f, setForm] = useState<Form>(() => (typeof window === "undefined" ? blank : loadSaved()));
  const [errors, setErrors] = useState<Errors>({});
  const [placed, setPlaced] = useState<{ orderId: string; link: string; total: number } | null>(null);
  const uid = useId();

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-mist" aria-label="Loading checkout" />;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm({ ...f, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };
  const s = summarise(lines);

  if (placed) return <Confirmation {...placed} />;

  if (!s.items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line py-20 text-center">
        <p className="font-display text-xl font-bold">Your cart is empty</p>
        <p className="mt-2 text-muted">Add a watch to your cart to check out.</p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Shop watches <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const ref = orderRef();
    const link = waLink(buildMessage(ref, f, lines));
    try {
      const { name, phone, email, city, otherCity, address } = f;
      window.localStorage.setItem(SAVED_KEY, JSON.stringify({ name, phone, email, city, otherCity, address }));
    } catch {
      /* ignore */
    }
    window.open(link, "_blank", "noopener,noreferrer");
    setPlaced({ orderId: ref, link, total: s.total });
    cart.clear();
    window.scrollTo({ top: 0 });
  };

  const field = (k: keyof Form) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });
  const err = (k: keyof Form) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm text-sale">
        {errors[k]}
      </p>
    ) : null;
  const label = (k: keyof Form, text: string, optional = false) => (
    <label htmlFor={`${uid}-${k}`} className="mb-1.5 block text-sm font-semibold">
      {text} {optional && <span className="font-normal text-muted">(optional)</span>}
    </label>
  );

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <div className="space-y-10">
        <div className="flex items-start gap-3 rounded-2xl bg-blue-tint p-4 text-sm text-ink-soft sm:p-5">
          <WhatsAppIcon size={22} className="mt-0.5 shrink-0 text-wa" />
          <p>
            <strong className="text-ink">How it works:</strong> when you place your order, WhatsApp opens with your order details filled in. Just
            press <strong>send</strong> and our team will confirm your order and delivery time.
          </p>
        </div>

        <fieldset>
          <legend className="font-display text-lg font-bold">Your details</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              {label("name", "Full name")}
              <input {...field("name")} className="field" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} />
              {err("name")}
            </div>
            <div>
              {label("phone", "Mobile number")}
              <input
                {...field("phone")}
                className="field"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0300 1234567"
                value={f.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
              {err("phone")}
            </div>
            <div>
              {label("email", "Email", true)}
              <input {...field("email")} className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} />
              {err("email")}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-lg font-bold">Delivery address</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className={f.city === "Other" ? "" : "sm:col-span-2"}>
              {label("city", "City")}
              <select {...field("city")} className="field" autoComplete="address-level2" value={f.city} onChange={(e) => set("city", e.target.value)}>
                <option value="">Select your city</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
                <option value="Other">Other city</option>
              </select>
              {err("city")}
            </div>
            {f.city === "Other" && (
              <div>
                {label("otherCity", "Your city")}
                <input {...field("otherCity")} className="field" value={f.otherCity} onChange={(e) => set("otherCity", e.target.value)} />
                {err("otherCity")}
              </div>
            )}
            <div className="sm:col-span-2">
              {label("address", "Full address")}
              <textarea
                {...field("address")}
                className="field min-h-24"
                rows={3}
                autoComplete="street-address"
                placeholder="House / flat no., street, area, nearest landmark"
                value={f.address}
                onChange={(e) => set("address", e.target.value)}
              />
              {err("address")}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-lg font-bold">Payment</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {site.payments.map((p) => (
              <label
                key={p.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border-[1.5px] p-4 transition-colors ${
                  f.payment === p.id ? "border-blue bg-blue-tint/60" : "border-line hover:border-ink-soft"
                }`}
              >
                <input type="radio" name="payment" value={p.id} checked={f.payment === p.id} onChange={() => set("payment", p.id)} className="mt-1 h-4 w-4 accent-blue" />
                <span>
                  <span className="block font-semibold">{p.label}</span>
                  <span className="block text-sm text-muted">{p.note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          {label("notes", "Order notes", true)}
          <textarea
            {...field("notes")}
            className="field min-h-20"
            rows={2}
            placeholder="Gift wrap, preferred delivery time, etc."
            value={f.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-mist p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-bold">Your order</h2>
        <ul className="mt-4 divide-y divide-line">
          {s.items.map((i) => (
            <li key={i.slug} className="flex items-center gap-3 py-3">
              <span className="relative shrink-0">
                <Image src={i.product.images[0]} alt="" width={56} height={56} className="h-14 w-14 rounded-lg bg-sand object-contain" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.6875rem] font-bold text-white">
                  {i.qty}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{i.product.name}</span>
                <span className="block text-xs text-muted">{i.product.colour}</span>
              </span>
              <span className="text-sm font-semibold">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-[0.9375rem]">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd>{formatPrice(s.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Delivery</dt>
            <dd>{s.delivery === 0 ? <span className="font-medium text-wa">Free</span> : formatPrice(s.delivery)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3">
            <dt className="font-semibold">Total</dt>
            <dd className="font-display text-xl font-bold">{formatPrice(s.total)}</dd>
          </div>
        </dl>
        <button type="submit" className="btn btn-wa mt-6 w-full">
          <WhatsAppIcon size={20} /> Place order on WhatsApp
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          {f.payment === "cod" ? "Pay cash when your watch arrives." : "We'll share payment details on WhatsApp."}
        </p>
      </aside>
    </form>
  );
}

function Confirmation({ orderId, link, total }: { orderId: string; link: string; total: number }) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-wa text-white">
        <CheckIcon size={32} />
      </span>
      <h2 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">Almost done: press send in WhatsApp</h2>
      <p className="mt-3 text-ink-soft">
        Your order <strong className="text-ink">{orderId}</strong> ({formatPrice(total)}) is ready in WhatsApp. Send the message and our team will
        confirm your order and delivery time.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
          <WhatsAppIcon size={20} /> Open WhatsApp again
        </a>
        <Link href="/shop" className="btn btn-outline">
          Continue shopping
        </Link>
      </div>
      <p className="mt-6 text-sm text-muted">WhatsApp didn&apos;t open? Use the button above, or message us at {site.whatsappDisplay} with your order reference.</p>
    </div>
  );
}
