import type { ReactNode } from "react";
import { CheckIcon } from "./Icons";

/**
 * The checkout's "Confirm order" button, with a small delivery scene while the order is placed:
 *   loading: the label lifts away, an Everon truck drives in, a parcel drops onto it, and the road
 *            keeps moving under it until the server has saved the order;
 *   leaving: the truck drives off with the parcel;
 *   done:    "Order placed" with a tick, just before the thank-you page.
 * If saving fails the checkout puts it back to "idle". All movement is CSS (globals.css, "order
 * button"); with reduced motion the scenes just switch without moving.
 */
export type OrderPhase = "idle" | "loading" | "leaving" | "done";

export function OrderButton({ phase, children }: { phase: OrderPhase; children: ReactNode }) {
  const busy = phase !== "idle";
  return (
    <button type="submit" disabled={busy} aria-busy={busy} data-phase={phase} className="btn btn-primary order-btn mt-6 w-full">
      <span className="order-btn-label">{children}</span>

      <span className="order-btn-scene" aria-hidden="true">
        <span className="order-road" />
        <span className="order-truck">
          <span className="order-parcel" />
          <svg viewBox="0 0 64 30" width="64" height="30">
            {/* flatbed and cab */}
            <rect x="2" y="17" width="39" height="5" rx="1.5" fill="#0a1527" />
            <path d="M40 22V8a3 3 0 0 1 3-3h9.5l8 8.5V22Z" fill="#0a1527" />
            <path d="M44 8.5h7.6l4.6 5H44Z" fill="#ffffff" opacity=".88" />
            <rect x="44" y="16" width="9" height="1.8" rx=".9" fill="#e2bf7e" />
            <circle cx="60" cy="18.5" r="1.2" fill="#fff3c4" />
            {/* wheels (they turn while the truck drives) */}
            <g className="order-wheel">
              <circle cx="14" cy="23" r="5" fill="#0a1527" />
              <circle cx="14" cy="23" r="2.2" fill="#c9ced6" />
              <rect x="13.4" y="18.6" width="1.2" height="8.8" fill="#c9ced6" opacity=".7" />
            </g>
            <g className="order-wheel">
              <circle cx="51" cy="23" r="5" fill="#0a1527" />
              <circle cx="51" cy="23" r="2.2" fill="#c9ced6" />
              <rect x="50.4" y="18.6" width="1.2" height="8.8" fill="#c9ced6" opacity=".7" />
            </g>
          </svg>
        </span>
      </span>

      <span className="order-btn-done" aria-hidden="true">
        <CheckIcon size={20} /> Order placed
      </span>
      <span className="sr-only" aria-live="polite">
        {phase === "loading" || phase === "leaving" ? "Placing your order…" : phase === "done" ? "Order placed" : ""}
      </span>
    </button>
  );
}
