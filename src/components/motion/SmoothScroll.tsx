"use client";

import { useEffect } from "react";
import { prefersReducedMotion, setLenis } from "@/lib/smooth-scroll";

/**
 * Lenis smooth scrolling for mouse and trackpad. Touch devices keep native scrolling,
 * and it is skipped for visitors who prefer reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    let destroyed = false;
    let destroy: (() => void) | undefined;
    import("lenis")
      .then(({ default: Lenis }) => {
        if (destroyed) return;
        const lenis = new Lenis({
          autoRaf: true,
          lerp: 0.11,
          anchors: { offset: -96 },
          stopInertiaOnNavigate: true,
          allowNestedScroll: true,
        });
        setLenis(lenis);
        destroy = () => {
          setLenis(null);
          lenis.destroy();
        };
      })
      // If it can't be downloaded, the page simply keeps the browser's own scrolling.
      .catch((err: unknown) => console.warn("Smooth scrolling unavailable:", err));
    return () => {
      destroyed = true;
      destroy?.();
    };
  }, []);
  return null;
}
