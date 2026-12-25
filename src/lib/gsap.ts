"use client";

import { useEffect, useRef, type RefObject } from "react";
import { onLenis, prefersReducedMotion } from "./smooth-scroll";

type GsapModule = typeof import("gsap");
type ScrollTriggerModule = typeof import("gsap/ScrollTrigger");

export type GsapLib = {
  gsap: GsapModule["gsap"];
  ScrollTrigger: ScrollTriggerModule["ScrollTrigger"];
};

let loading: Promise<GsapLib> | null = null;

/** Resolves once the page has finished loading and the browser has a quiet moment. */
function afterLoadAndIdle() {
  return new Promise<void>((resolve) => {
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => resolve(), { timeout: 1200 }) : setTimeout(resolve, 200));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });
}

/**
 * GSAP + ScrollTrigger are fetched only after the page has loaded and gone idle, so they never
 * compete with the first paint. Content is fully visible before then; the effects simply start a moment later.
 * If the download fails (a dropped connection, or a tab left open across a new release), the page stays
 * as it is without effects, and the next page tries again.
 */
export function loadGsap(): Promise<GsapLib> {
  loading ??= afterLoadAndIdle()
    .then(() => Promise.all([import("gsap"), import("gsap/ScrollTrigger")]))
    .then(([g, st]) => {
      const { gsap } = g;
      const { ScrollTrigger } = st;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      // Keep scroll-linked animations in step with Lenis smooth scrolling.
      const update = () => ScrollTrigger.update();
      onLenis((lenis) => lenis?.on("scroll", update));
      return { gsap, ScrollTrigger };
    })
    .catch((err: unknown) => {
      loading = null;
      throw err;
    });
  return loading;
}

/** For callers: the effects are extras, so a failed load is noted in the console and otherwise ignored. */
export const skipEffects = (err: unknown) => console.warn("Scroll effects unavailable:", err);

/**
 * Runs a GSAP setup function scoped to `scope` once GSAP has loaded.
 * Everything it creates is reverted on unmount. Skipped entirely for reduced motion.
 */
export function useGsap(scope: RefObject<HTMLElement | null>, setup: (lib: GsapLib, root: HTMLElement) => void | (() => void)) {
  const setupRef = useRef(setup);
  useEffect(() => {
    setupRef.current = setup;
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    loadGsap()
      .then((lib) => {
        const root = scope.current;
        if (cancelled || !root) return;
        let extra: void | (() => void);
        const ctx = lib.gsap.context(() => {
          extra = setupRef.current(lib, root);
        }, root);
        revert = () => {
          extra?.();
          ctx.revert();
        };
      })
      .catch(skipEffects);
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [scope]);
}
