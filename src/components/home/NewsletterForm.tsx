"use client";

import { useId, useState } from "react";
import { isEmail } from "@/lib/order";
import { waLink } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";

/**
 * Newsletter sign-up. There is no mailing-list service yet, so this sends the address to the shop on
 * WhatsApp, where it can be added to the list by hand. Swap the submit handler for a real mailing-list
 * service (Mailchimp, Brevo, ...) when there is one.
 */
export function NewsletterForm() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <form
      noValidate
      className="w-full lg:max-w-[26rem] xl:max-w-[30rem]"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isEmail(email)) {
          setError("Please enter a valid email address.");
          return;
        }
        setError("");
        setSent(true);
        track("sign_up", { method: "newsletter" });
        window.open(waLink(`Hi Everon! Please add me to your newsletter for new arrivals and offers.\nEmail: ${email.trim()}`), "_blank", "noopener,noreferrer");
      }}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-0">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={100}
          placeholder="Enter your email"
          value={email}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : sent ? `${id}-ok` : undefined}
          onChange={(e) => setEmail(e.target.value)}
          className="h-12 w-full min-w-0 rounded-full bg-white sm:flex-1 px-5 text-[0.9375rem] text-ink outline-none ring-2 ring-transparent transition-shadow placeholder:text-muted focus:ring-gold sm:rounded-r-none sm:pr-8"
        />
        <button type="submit" className="btn btn-primary h-12 min-h-0 sm:-ml-6 sm:px-8">
          Subscribe
        </button>
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-[#ffb4a3]">
          {error}
        </p>
      )}
      {sent && !error && (
        <p id={`${id}-ok`} role="status" className="mt-2 text-sm text-gold-light">
          Thank you! Send the WhatsApp message to confirm.
        </p>
      )}
    </form>
  );
}
