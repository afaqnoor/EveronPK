import type { KeyboardEvent } from "react";

/** The site's "soft ease-out" curve for Motion animations; the same curve as --ease-out-soft in globals.css. */
export const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * Keyboard behaviour for a role="radiogroup" (WAI-ARIA radio group pattern). Put it on the group's
 * onKeyDown, and give the chosen option tabIndex 0 and the others -1, so Tab stops once on the group
 * and the arrow keys (or Home and End) move to another option and choose it.
 */
export function onRadioGroupKeys(e: KeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (step === undefined && e.key !== "Home" && e.key !== "End") return;
  const radios = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
  const at = radios.indexOf(document.activeElement as HTMLElement);
  if (at < 0) return;
  e.preventDefault();
  const n = radios.length;
  const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (at + (step ?? 0) + n) % n;
  radios[next].focus();
  radios[next].click();
}
