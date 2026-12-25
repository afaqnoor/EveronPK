"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { loadGsap, skipEffects, type GsapLib } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/smooth-scroll";

/**
 * Site-wide scroll animations, driven by data attributes in the markup:
 *
 *   data-reveal            fade up as it scrolls into view (default)
 *   data-reveal="fade"     fade only
 *   data-reveal="scale"    fade + grow slightly
 *   data-reveal="clip"     image tile unmasks from the edges
 *   data-reveal="words"    each .rw-i word rises out of its mask (see <SplitWords>)
 *   data-parallax="12"     drifts ±12% vertically while its parent scrolls past
 *
 * Content is visible by default: only elements still below the fold are hidden, and only once
 * GSAP has loaded. So there is no flash, no hidden content for crawlers, and nothing breaks
 * without JavaScript.
 */

type Vars = Record<string, string | number>;

const FROM: Record<string, Vars> = {
  up: { opacity: 0, y: 36 },
  fade: { opacity: 0 },
  scale: { opacity: 0, scale: 0.94, y: 24 },
  clip: { clipPath: "inset(16% 7% 0% 7% round 28px)" },
};
const TO: Record<string, Vars> = {
  up: { opacity: 1, y: 0, duration: 0.9 },
  fade: { opacity: 1, duration: 1 },
  scale: { opacity: 1, scale: 1, y: 0, duration: 1 },
  clip: { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.3 },
};

function setup({ gsap, ScrollTrigger }: GsapLib) {
  const fold = window.innerHeight * 0.94;
  const pending = new Set<HTMLElement>();

  const play = (el: HTMLElement, delay = 0) => {
    if (!pending.delete(el)) return;
    const type = el.dataset.reveal || "up";
    if (type === "words") {
      gsap.to(el.querySelectorAll(".rw-i"), { yPercent: 0, duration: 1.15, ease: "expo.out", stagger: 0.06, delay });
      return;
    }
    gsap.to(el, { ...(TO[type] ?? TO.up), ease: "expo.out", delay, clearProps: "opacity,transform,clipPath" });
  };

  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    if (el.getBoundingClientRect().top < fold) return; // already on screen: leave it alone
    const type = el.dataset.reveal || "up";
    if (type === "words") gsap.set(el.querySelectorAll(".rw-i"), { yPercent: 115 });
    else gsap.set(el, FROM[type] ?? FROM.up);
    pending.add(el);
  });

  if (pending.size) {
    ScrollTrigger.batch([...pending], {
      start: "top 92%",
      once: true,
      onEnter: (batch) => batch.forEach((el, i) => play(el as HTMLElement, i * 0.09)),
    });
    // Safety net: anything still hidden is shown when the visitor reaches the very bottom.
    ScrollTrigger.create({
      start: () => ScrollTrigger.maxScroll(window) - 4,
      onEnter: () => [...pending].forEach((el) => play(el)),
    });
  }

  document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
    const amount = Number(el.dataset.parallax) || 10;
    gsap.fromTo(
      el,
      { yPercent: -amount },
      { yPercent: amount, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } },
    );
  });
}

export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const frame = requestAnimationFrame(() => {
      loadGsap()
        .then((lib) => {
          if (cancelled) return;
          const ctx = lib.gsap.context(() => setup(lib));
          // Content can change height after load (fonts, filters, the cart); keep trigger positions accurate.
          let t: ReturnType<typeof setTimeout>;
          const ro = new ResizeObserver(() => {
            clearTimeout(t);
            t = setTimeout(() => lib.ScrollTrigger.refresh(), 150);
          });
          ro.observe(document.body);
          cleanup = () => {
            clearTimeout(t);
            ro.disconnect();
            ctx.revert();
          };
        })
        .catch(skipEffects);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      cleanup?.();
    };
  }, [pathname]);

  return null;
}
