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
import { OrderButton, type OrderPhase } from "@/components/OrderButton";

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
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [phase, setPhase] = useState<OrderPhase>("idle");
  const busy = phase !== "idle";
  const [failed, setFailed] = useState<"" | "too_many" | "offline">("");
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

  /**
   * "site": the order is saved on our server and confirmed right here (the main button).
   * "whatsapp": the same, and WhatsApp opens with the order too (for people who'd rather chat).
   */
  const submit = (via: "site" | "whatsapp") => {
    if (busy) return;
    const errs = validateOrder(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      track("checkout_error", { fields: Object.keys(errs).join(","), count: Object.keys(errs).length });
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const ref = orderRef();
    const summary = s;
    const form = f;
    const items = summary.items.map((i) => itemOf(i.product, i.qty));
    const phone = form.phone;
    const done = (orderId: string) => {
      try {
        const { name, phone, email, city, otherCity, address } = form;
        window.localStorage.setItem(SAVED_CUSTOMER_KEY, JSON.stringify({ name, phone, email, city, otherCity, address }));
        window.sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      } catch {
        /* storage blocked: the details just aren't remembered for next time */
      }
      track("generate_lead", { value: summary.total, items, area: via });
      track("purchase", { transaction_id: orderId, value: summary.total, shipping: summary.delivery, items, payment_type: form.payment, city: form.city === "Other" ? "Other" : form.city, area: via });
      cart.clear();
    };
    setFailed("");
    const saving = saveOrder({ ref, form, lines: summary.items.map((i) => ({ slug: i.slug, qty: i.qty })), website });

    if (via === "whatsapp") {
      // WhatsApp has to open in the same tap (browsers block a new tab opened later); the order is saved too
      const link = waLink(orderMessage(ref, form, summary));
      window.open(link, "_blank", "noopener,noreferrer");
      done(ref);
      setPlaced({ orderId: ref, link, total: summary.total, phone, payment: form.payment, via, saved: "saving" });
      saving.then((r) => setPlaced((p) => p && { ...p, orderId: r.ref ?? p.orderId, saved: r.saved ? "saved" : "failed" }));
      return;
    }

    // on the site: the truck drives in while the server saves the order (OrderButton); once it's
    // saved the truck drives off, then the thank-you page. If it can't be saved, keep the cart and say so.
    setPhase("loading");
    const started = Date.now();
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    void saving.then((r) => {
      if (!r.saved) {
        setPhase("idle");
        setFailed(r.error === "too_many" ? "too_many" : "offline");
        track("checkout_error", { fields: `server_${r.error ?? "offline"}`, count: 1 });
        return;
      }
      const orderId = r.ref ?? ref;
      const finish = () => {
        done(orderId); // (clears the cart, so only now: the checkout would otherwise show "cart is empty")
        setPlaced({ orderId, link: waLink(orderMessage(orderId, form, summary)), total: summary.total, phone, payment: form.payment, via, saved: "saved" });
      };
      if (still) return finish();
      // let the parcel land first (about 1.2 s), then drive off (0.75 s) and show "Order placed" (0.9 s)
      setTimeout(() => {
        setPhase("leaving");
        setTimeout(() => {
          setPhase("done");
          setTimeout(finish, 900);
        }, 750);
      }, Math.max(0, 1250 - (Date.now() - started)));
    });
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submit("site");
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
            <strong className="text-ink">How it works:</strong> fill in your details and press <strong>Confirm order</strong>. Your order is placed
            right here, no account needed. We then message or call you on WhatsApp to confirm the delivery time.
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
        {failed && (
          <div role="alert" className="mt-5 rounded-xl border border-sale/40 bg-sale/5 p-3 text-sm">
            <p className="font-semibold text-sale">
              {failed === "too_many" ? "Too many orders from this connection. Please wait a few minutes." : "We couldn't place your order. Check your internet and try again."}
            </p>
            <p className="mt-1 text-ink-soft">Or send it to us on WhatsApp with the button below.</p>
          </div>
        )}
        <OrderButton phase={phase}>
          <CheckIcon size={20} /> Confirm order · {formatPrice(s.total)}
        </OrderButton>
        <p className="mt-3 text-center text-xs text-muted">
          {f.payment === "cod"
            ? "Pay cash when your watch arrives."
            : `After we confirm, send ${formatPrice(s.total)} to Easypaisa ${site.easypaisa.display}.`}
        </p>
        <div className="my-4 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>
        <button type="button" disabled={busy} onClick={() => submit("whatsapp")} className="btn btn-outline w-full disabled:opacity-70">
          <WhatsAppIcon size={20} className="text-wa" /> Order on WhatsApp instead
        </button>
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
type Placed = { orderId: string; link: string; total: number; phone: string; payment: string; via: "site" | "whatsapp"; saved: Saved };

/**
 * Sends the order to the store's server (worker/index.ts → the orders database). Never throws: if the
 * server can't be reached (a weak connection, or a host without the server), the customer is asked to
 * send the WhatsApp message instead, which carries the same order.
 */
async function saveOrder(payload: { ref: string; form: Form; lines: { slug: string; qty: number }[]; website: string }): Promise<{ saved: boolean; ref?: string; error?: string }> {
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
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; error?: string };
    return { saved: res.ok && data.ok === true, ref: typeof data.ref === "string" ? data.ref : undefined, error: typeof data.error === "string" ? data.error : undefined };
  } catch {
    return { saved: false };
  } finally {
    clearTimeout(timer);
  }
}

function Confirmation({ orderId, link, total, phone, payment, via, saved }: Placed) {
  // the page gets much shorter here; jump (not smooth-scroll) to the top so the message is in view
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const easypaisa = payment === "easypaisa";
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
              Order number <strong className="text-ink">{orderId}</strong> · {formatPrice(total)}
            </p>
            <ol className="mx-auto mt-6 max-w-md space-y-3 rounded-2xl bg-mist p-5 text-left text-sm text-ink-soft">
              <li className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">1</span>
                <span>
                  We message or call you on <strong className="text-ink">{phone}</strong> to confirm your order, usually within a few minutes.
                </span>
              </li>
              {easypaisa && (
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">2</span>
                  <span>
                    Then send <strong className="text-ink">{formatPrice(total)}</strong> to Easypaisa <strong className="text-ink">{site.easypaisa.display}</strong>.
                  </span>
                </li>
              )}
              <li className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">{easypaisa ? 3 : 2}</span>
                <span>Your watch ships, and we send you the courier tracking number.{easypaisa ? "" : " Pay cash when it arrives."}</span>
              </li>
            </ol>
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
        <Link href="/shop" className="btn btn-primary">
          Continue shopping
        </Link>
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          <WhatsAppIcon size={20} className="text-wa" /> {via === "whatsapp" ? "Open WhatsApp again" : "Chat with us on WhatsApp"}
        </a>
      </div>
      <p className="mt-6 text-sm text-muted">
        Questions? Message us on WhatsApp at {site.whatsappDisplay} ({site.hours}) with your order number.
      </p>
    </div>
  );
}
