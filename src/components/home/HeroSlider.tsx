"use client";

import { Children, useEffect, useState } from "react";

/**
 * The home hero carousel. Every slide is rendered on the server (the first one is visible without
 * JavaScript); this only switches which one is shown. It moves on by itself once through the slides
 * and then rests on the first, pauses while hovered or focused, stops when a dot is used, and
 * doesn't move at all for visitors who prefer reduced motion.
 *
 * Slides other than the first stay out of the page (display: none, so their photos don't download and
 * compete with the first one) until shortly before they are due: each one is "seen" a slide ahead.
 */
export function HeroSlider({ children, labels, interval = 6500 }: { children: React.ReactNode; labels: string[]; interval?: number }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState<number[]>([0]);
  const see = (...idx: number[]) => setSeen((s) => (idx.every((i) => s.includes(i)) ? s : [...new Set([...s, ...idx])]));

  // bring in the next slide once the page has settled, then always keep one slide ahead
  useEffect(() => {
    if (n < 2) return;
    const t = setTimeout(() => see((active + 1) % n), active === 0 ? 2500 : 0);
    return () => clearTimeout(t);
  }, [active, n]);

  useEffect(() => {
    if (!auto || paused || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      const next = (active + 1) % n;
      setActive(next);
      if (next === 0) setAuto(false); // one full round, then rest
    }, interval);
    return () => clearTimeout(t);
  }, [active, auto, paused, n, interval]);

  return (
    <div
      className="grid"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
    >
      {slides.map((slide, i) => (
        <div key={i} className="hero-slide" data-active={i === active} data-seen={seen.includes(i) || undefined} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${labels[i]}`}>
          {slide}
        </div>
      ))}
      {n > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center sm:bottom-6">
          {labels.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-label={`Show slide ${i + 1}: ${label}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => {
                setAuto(false);
                see(i);
                setActive(i);
              }}
              className="group grid h-8 min-w-7 place-items-center px-1"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-500 ease-out-soft ${
                  i === active ? "w-6 bg-gold" : "w-2 bg-ink/25 group-hover:bg-ink/50"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
