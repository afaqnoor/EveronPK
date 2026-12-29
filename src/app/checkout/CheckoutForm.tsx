"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cities, site } from "@/config/site";
import { cart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import { waLink } from "@/lib/whatsapp";
import {
  blankForm,
  CHECKOUT_DRAFT_KEY,
  maxLength,
  orderMessage,
  orderRef,
  restoreCustomer,
  restoreDraft,
  SAVED_CUSTOMER_KEY,
  validateOrder,
  type CustomerForm as Form,
  type FormErrors as Errors,
} from "@/lib/order";
import { itemOf, track } from "@/lib/analytics";
import { ArrowRight, CheckIcon, WhatsAppIcon } from "@/components/Icons";
import { Img } from "@/components/Img";

function loadSaved(): Form {
  try {
    // a form half-filled in this tab (survives a refresh) comes first, then the details from the last order
    const draft = window.sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (draft) return restoreDraft(JSON.parse(draft));
    const raw = window.localStorage.getItem(SAVED_CUSTOMER_KEY);
    return raw ? restoreCustomer(JSON.parse(raw)) : blankForm;
  } catch {
    return blankForm; // storage blocked or unreadable: start with an empty form
  }
}

export function CheckoutForm() {
  const hydrated = useHydrated();
  const s = useCart();
  const [f, setForm] = useState<Form>(() => (typeof window === "undefined" ? blankForm : loadSaved()));
  const [errors, setErrors] = useState<Errors>({});
  const [placed, setPlaced] = useState<{ orderId: string; link: string; total: number; saved: Saved } | null>(null);
  // a field people never see or fill in; bots that fill every field give themselves away (see readOrder)
  const [website, setWebsite] = useState("");
  const uid = useId();

  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !s.items.length) return;
    checkoutTracked.current = true;
    track("begin_checkout", { value: s.total, items: s.items.map((i) => itemOf(i.product, i.qty)) });
  }, [s]);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-mist" aria-label="Loading checkout" />;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    const next = { ...f, [k]: v };
    setForm(next);
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
    try {
      window.sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the form just isn't kept over a refresh */
    }
  };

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
    const errs = validateOrder(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      track("checkout_error", { fields: Object.keys(errs).join(","), count: Object.keys(errs).length });
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const ref = orderRef();
    const link = waLink(orderMessage(ref, f, s));
    try {
      const { name, phone, email, city, otherCity, address } = f;
      window.localStorage.setItem(SAVED_CUSTOMER_KEY, JSON.stringify({ name, phone, email, city, otherCity, address }));
      window.sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } catch {
      /* storage blocked: the details just aren't remembered for next time */
    }
    // 1. the order goes to our server straight away (it reaches the admin panel even if WhatsApp is never sent)…
    const saving = saveOrder({ ref, form: f, lines: s.items.map((i) => ({ slug: i.slug, qty: i.qty })), website });
    // 2. …and WhatsApp opens in the same tap (it has to happen right away, or browsers block the new tab)
    window.open(link, "_blank", "noopener,noreferrer");
    const items = s.items.map((i) => itemOf(i.product, i.qty));
    track("generate_lead", { value: s.total, items });
    track("purchase", { transaction_id: ref, value: s.total, shipping: s.delivery, items, payment_type: f.payment, city: f.city === "Other" ? "Other" : f.city });
    setPlaced({ orderId: ref, link, total: s.total, saved: "saving" });
    cart.clear();
    saving.then((r) => setPlaced((p) => p && { ...p, orderId: r.ref ?? p.orderId, saved: r.saved ? "saved" : "failed" }));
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
    <form noValidate onSubmit={onSubmit} data-area="checkout" data-clarity-mask="true" className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      <div className="space-y-10">
        <div className="flex items-start gap-3 rounded-2xl bg-cream p-4 text-sm text-ink-soft sm:p-5">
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
              <input {...field("name")} maxLength={maxLength.name} className="field" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} />
              {err("name")}
            </div>
            <div>
              {label("phone", "Mobile number")}
              <input
                {...field("phone")} maxLength={maxLength.phone}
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
              <input {...field("email")} maxLength={maxLength.email} className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} />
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
                <input {...field("otherCity")} maxLength={maxLength.otherCity} className="field" value={f.otherCity} onChange={(e) => set("otherCity", e.target.value)} />
                {err("otherCity")}
              </div>
            )}
            <div className="sm:col-span-2">
              {label("address", "Full address")}
              <textarea
                {...field("address")} maxLength={maxLength.address}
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
                  f.payment === p.id ? "border-gold bg-cream/60" : "border-line hover:border-ink-soft"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={p.id}
                  checked={f.payment === p.id}
                  onChange={() => {
                    set("payment", p.id);
                    track("add_payment_info", { payment_type: p.id, value: s.total, items: s.items.map((i) => itemOf(i.product, i.qty)) });
                  }} className="mt-1 h-4 w-4 accent-navy" />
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
            {...field("notes")} maxLength={maxLength.notes}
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
                <Img src={i.product.images[0]} alt="" sizes="56px" className="h-14 w-14 rounded-lg bg-cloud object-contain" />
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
          {f.payment === "cod"
            ? "Pay cash when your watch arrives."
            : `We confirm your order on WhatsApp, then you send ${formatPrice(s.total)} to Easypaisa ${site.easypaisa.display}.`}
        </p>
        <p className="mt-2 text-center text-xs text-muted">
          Damaged or wrong watch? We replace it free.{" "}
          <Link href="/policies/returns" className="underline underline-offset-2 hover:text-gold-deep">
            Details
          </Link>
        </p>
      </aside>
    </form>
  );
}

type Saved = "saving" | "saved" | "failed";

/**
 * Sends the order to the store's server (worker/index.ts → the orders database). Never throws: if the
 * server can't be reached (a weak connection, or a host without the server), the customer is asked to
 * send the WhatsApp message instead, which carries the same order.
 */
async function saveOrder(payload: { ref: string; form: Form; lines: { slug: string; qty: number }[]; website: string }): Promise<{ saved: boolean; ref?: string }> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 15_000);
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
      signal: stop.signal,
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string };
    return { saved: res.ok && data.ok === true, ref: typeof data.ref === "string" ? data.ref : undefined };
  } catch {
    return { saved: false };
  } finally {
    clearTimeout(timer);
  }
}

function Confirmation({ orderId, link, total, saved }: { orderId: string; link: string; total: number; saved: Saved }) {
  // the page gets much shorter here; jump (not smooth-scroll) to the top so the message is in view
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <span
        className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-white ${saved === "saving" ? "animate-pulse bg-navy" : "bg-wa"}`}
        aria-hidden="true"
      >
        <CheckIcon size={32} />
      </span>
      <div aria-live="polite">
        {saved === "saved" ? (
          <>
            <h2 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">Thank you! Your order is placed</h2>
            <p className="mt-3 text-ink-soft">
              We&apos;ve received your order <strong className="text-ink">{orderId}</strong> ({formatPrice(total)}). Our team will confirm it on WhatsApp
              at the number you gave us, usually within a few minutes.
            </p>
            <p className="mt-2 text-sm text-muted">Pressing send in WhatsApp as well helps us confirm it even faster.</p>
          </>
        ) : saved === "saving" ? (
          <>
            <h2 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">Placing your order…</h2>
            <p className="mt-3 text-ink-soft">
              Order <strong className="text-ink">{orderId}</strong> ({formatPrice(total)}). This only takes a moment.
            </p>
          </>
        ) : (
          <>
            <h2 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">Almost done: press send in WhatsApp</h2>
            <p className="mt-3 text-ink-soft">
              Your order <strong className="text-ink">{orderId}</strong> ({formatPrice(total)}) is ready in WhatsApp. Send the message and our team will
              confirm your order and delivery time.
            </p>
          </>
        )}
      </div>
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
