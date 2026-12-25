import type Lenis from "lenis";

/**
 * Shared handle on the Lenis smooth-scroll instance (desktop only, off for reduced motion).
 * Kept outside React so scroll locks and GSAP can reach it without prop drilling.
 */
let instance: Lenis | null = null;
const listeners = new Set<(l: Lenis | null) => void>();

export function setLenis(l: Lenis | null) {
  instance = l;
  listeners.forEach((fn) => fn(l));
}

export function getLenis() {
  return instance;
}

/** Calls `fn` now (if Lenis is running) and whenever it is created or destroyed. */
export function onLenis(fn: (l: Lenis | null) => void) {
  listeners.add(fn);
  if (instance) fn(instance);
  return () => listeners.delete(fn);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
