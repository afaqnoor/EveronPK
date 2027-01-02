"use client";

import { Children, useEffect, useRef, useState } from "react";

/**
 * The home hero carousel. Every slide is rendered on the server (the first one is visible without
 * JavaScript); this only switches which one is shown.
 *
 * - Moves on every `interval` ms (2 s) and keeps going round; pauses while hovered or focused, and
 *   doesn't move at all for visitors who prefer reduced motion. The timer is the active dot's fill
 *   (a CSS animation): when it finishes the next slide comes, and pausing pauses the fill.
 * - The active dot is a pill that fills up until the next slide (it pauses with the slider), next to
 *   a "01 / 03" counter. Dots and a swipe on phones change the slide.
 * - The leaving watch turns away to the left and blurs; the new one comes in from the right
 *   (data-leaving, CSS under "home hero slider" in globals.css). On computers the watch follows the
 *   mouse a little (--px/--py).
 *
 * Slides other than the first stay out of the page (display: none, so their photos don't download and
 * compete with the first one) until shortly before they are due: each one is "seen" a slide ahead.
 */
export function HeroSlider({ children, labels, interval = 2000 }: { children: React.ReactNode; labels: string[]; interval?: number }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  // null until the page's JavaScript is running: the fill (the timer) only starts then, since the
  // home page loads its JavaScript late and a fill that finished before that would never move on
  const [still, setStill] = useState<boolean | null>(null);
  const [seen, setSeen] = useState<number[]>([0]);
  const box = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const see = (...idx: number[]) => setSeen((s) => (idx.every((i) => s.includes(i)) ? s : [...new Set([...s, ...idx])]));

  const go = (to: number) => {
    const next = ((to % n) + n) % n;
    if (next === active) return;
    see(next);
    setLeaving(active);
    setActive(next);
  };

  useEffect(() => {
    const t = setTimeout(() => setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches), 0);
    return () => clearTimeout(t);
  }, []);

  // bring in the next slide once the page has settled, then always keep one slide ahead
  useEffect(() => {
    if (n < 2) return;
    const t = setTimeout(() => see((active + 1) % n), active === 0 ? Math.min(2500, interval * 0.4) : 0);
    return () => clearTimeout(t);
  }, [active, n, interval]);

  // (moving on is driven by the active dot's fill finishing, so the bar and the slide stay in step,
  // also across a pause: see onAnimationEnd below)

  // the watch leans towards the mouse (computers only)
  useEffect(() => {
    const el = box.current;
    if (!el || still || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [still]);

  return (
    <div
      ref={box}
      className="hero-slider grid touch-pan-y"
      data-paused={paused || still || undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) go(active + (dx < 0 ? 1 : -1));
      }}
      onPointerCancel={() => (swipe.current = null)}
    >
      {slides.map((slide, i) => (
        <div
          key={i}
          className="hero-slide"
          data-active={i === active}
          data-leaving={i === leaving && i !== active ? true : undefined}
          data-seen={seen.includes(i) || undefined}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${n}: ${labels[i]}`}
        >
          {slide}
        </div>
      ))}
      {n > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 sm:bottom-6">
          <span className="font-mono text-xs font-semibold tabular-nums tracking-wider text-ink-soft" aria-hidden="true">
            <span className="text-gold-deep">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
          </span>
          <div className="flex items-center">
            {labels.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-label={`Show slide ${i + 1}: ${label}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => go(i)}
                className="group grid h-8 place-items-center px-1"
              >
                <span
                  className={`relative block h-2 overflow-hidden rounded-full transition-all duration-500 ease-out-soft ${
                    i === active ? "w-10 bg-ink/15" : "w-2 bg-ink/25 group-hover:bg-ink/50"
                  }`}
                >
                  {i === active &&
                    still !== null &&
                    (still ? (
                      <span className="absolute inset-0 rounded-full bg-gold" />
                    ) : (
                      <span
                        key={active}
                        className="hero-dot-fill"
                        style={{ animationDuration: `${interval}ms` }}
                        onAnimationEnd={() => {
                          // with reduced motion the fill "ends" at once: don't let that flip the slides
                          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) go(active + 1);
                        }}
                      />
                    ))}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
