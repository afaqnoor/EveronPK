"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { imageLabel, type Product } from "@/data/products";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Img } from "./Img";
import { Badges, Morph } from "./ProductCard";
import { ChevronLeft, ChevronRight } from "./Icons";
import { track } from "@/lib/analytics";

export function ProductGallery({ p }: { p: Product }) {
  const [[active, direction], setActive] = useState<[number, number]>([0, 0]);
  const zoom = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const tiltFrame = useRef(0);
  const touch = useMediaQuery("(pointer: coarse)");
  const many = p.images.length > 1;

  const thumbs = useRef<HTMLDivElement>(null);

  /** Shows image i. `dir` is the way it slides in (1 = from the right); by default, the way the index moves. `how` is for analytics. */
  const go = (i: number, dir?: number, how = "thumbnail") => {
    const next = (i + p.images.length) % p.images.length;
    if (next === active) return;
    setActive([next, dir ?? (next > active ? 1 : -1)]);
    track("gallery_photo", { item_id: p.slug, photo: next + 1, of: p.images.length, method: how });
  };
  // the arrows wrap round (last → first), and still slide the way the arrow points
  const step = (dir: 1 | -1, how = "arrow") => go(active + dir, dir, how);

  // keep the chosen thumbnail in view when there are more than fit (Frost has 12)
  useEffect(() => {
    const row = thumbs.current;
    const el = row?.children[active] as HTMLElement | undefined;
    if (!row || !el) return;
    const left = el.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + el.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: left - (row.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [active]);

  /**
   * 3D tilt: the photo leans towards the pointer (the mouse, or a finger held on it), lifts a little,
   * and a soft highlight follows it. The values go to CSS variables (see .tilt-frame in globals.css),
   * once per frame, so React never re-renders for it. Off for visitors who ask for reduced motion.
   */
  const tilt = (x: number, y: number) => {
    const el = frame.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(tiltFrame.current);
    tiltFrame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (x - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (y - r.top) / r.height));
      el.dataset.tilt = "";
      el.style.setProperty("--rx", `${((0.5 - py) * 12).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * 12).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      // the shadow falls away from the side that lifts
      el.style.setProperty("--sx", `${((0.5 - px) * 28).toFixed(1)}px`);
      el.style.setProperty("--sy", `${(18 + (0.5 - py) * 20).toFixed(1)}px`);
    });
  };
  const untilt = () => {
    cancelAnimationFrame(tiltFrame.current);
    const el = frame.current;
    if (!el) return;
    delete el.dataset.tilt;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  useEffect(() => () => cancelAnimationFrame(tiltFrame.current), []);

  // magnifier that follows the mouse, plus the tilt (a finger tilts only while it is held down)
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") {
      if (e.buttons) tilt(e.clientX, e.clientY);
      return;
    }
    tilt(e.clientX, e.clientY);
    if (!zoom.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    zoom.current.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    zoom.current.style.transform = "scale(1.85)";
  };
  const onLeave = () => {
    untilt();
    if (zoom.current) zoom.current.style.transform = "";
  };

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-24">
      <div
        ref={frame}
        data-area="gallery"
        className="tilt-frame group/gallery relative overflow-hidden rounded-[2rem] bg-cloud outline-none focus-visible:ring-2 focus-visible:ring-gold lg:cursor-zoom-in"
        onPointerMove={onMove}
        onPointerDown={(e) => e.pointerType !== "mouse" && tilt(e.clientX, e.clientY)}
        onPointerUp={(e) => e.pointerType !== "mouse" && untilt()}
        onPointerCancel={untilt}
        onPointerLeave={onLeave}
        tabIndex={many ? 0 : undefined}
        role={many ? "region" : undefined}
        aria-roledescription={many ? "carousel" : undefined}
        aria-label={many ? `${p.name} photos` : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1, "keyboard");
          else if (e.key === "ArrowLeft") step(-1, "keyboard");
          else return;
          e.preventDefault();
        }}
      >
        <Badges p={p} />
        <Morph slug={p.slug}>
          <div className="relative aspect-square">
            <div ref={zoom} className="absolute inset-0 transition-transform duration-300 ease-out-soft">
              <AnimatePresence initial={false} custom={direction}>
                <m.div
                  key={active}
                  custom={direction}
                  className="absolute inset-0 touch-pan-y"
                  initial={{ opacity: 0, x: direction * 40, scale: 1.03 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: direction * -40 }}
                  transition={{ duration: 0.5, ease: EASE_OUT_SOFT }}
                  drag={touch && many ? "x" : false}
                  dragSnapToOrigin
                  dragElastic={0.25}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) go(active + 1, undefined, "swipe");
                    else if (info.offset.x > 50) go(active - 1, undefined, "swipe");
                  }}
                >
                  <Img
                    src={p.images[active]}
                    alt={`${p.name}, ${imageLabel(p, active).toLowerCase()}`}
                    sizes="(min-width: 1024px) 600px, 100vw"
                    priority
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </Morph>
        <span aria-hidden="true" className="tilt-glare" />
        {many && (
          <>
            <GalleryArrow dir={-1} label="Previous photo" onClick={() => step(-1)} onZoomOff={onLeave} />
            <GalleryArrow dir={1} label="Next photo" onClick={() => step(1)} onZoomOff={onLeave} />
            <span
              aria-live="polite"
              className="pointer-events-none absolute right-4 top-4 z-10 rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold tabular-nums text-ink shadow-sm backdrop-blur-sm"
            >
              {active + 1} / {p.images.length}
            </span>
          </>
        )}
        {many && touch && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5" aria-hidden="true">
            {p.images.map((src, i) => (
              <span key={src} className={`h-1.5 rounded-full bg-ink/70 transition-all duration-300 ${i === active ? "w-5" : "w-1.5 opacity-40"}`} />
            ))}
          </div>
        )}
      </div>
      {many && (
        <div ref={thumbs} className="-m-1 flex gap-2.5 overflow-x-auto p-1 [scrollbar-width:none] sm:gap-3" role="group" aria-label="Product images">
          {p.images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${imageLabel(p, i).toLowerCase()}`}
              aria-pressed={active === i}
              className={`shrink-0 overflow-hidden rounded-2xl bg-cloud transition-[box-shadow,opacity,transform] duration-300 hover:-translate-y-0.5 ${
                active === i ? "ring-2 ring-gold ring-offset-2" : "opacity-70 hover:opacity-100"
              }`}
            >
              <Img src={src} alt="" sizes="96px" className="h-16 w-16 object-cover sm:h-20 sm:w-20 lg:h-24 lg:w-24" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Round "previous / next" button on the main photo. Always shown on phones; on larger screens it
 * slides in from its edge when the photo is hovered (or when it has keyboard focus).
 */
function GalleryArrow({ dir, label, onClick, onZoomOff }: { dir: 1 | -1; label: string; onClick: () => void; onZoomOff: () => void }) {
  const Icon = dir === 1 ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      // the magnifier follows the mouse over the photo: switch it off while over the button
      onPointerMove={(e) => {
        e.stopPropagation();
        onZoomOff();
      }}
      className={`group/arrow absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-ink shadow-[0_8px_24px_-10px_rgb(10_21_39/0.5)] ring-1 ring-black/5 backdrop-blur-sm transition-[opacity,translate,scale,background-color,color] duration-300 ease-out-soft hover:scale-110 hover:bg-navy hover:text-white active:scale-95 sm:h-11 sm:w-11 ${
        dir === 1 ? "right-3 sm:right-4" : "left-3 sm:left-4"
      } [@media(pointer:fine)]:opacity-0 [@media(pointer:fine)]:group-hover/gallery:translate-x-0 [@media(pointer:fine)]:group-hover/gallery:opacity-100 [@media(pointer:fine)]:group-focus-within/gallery:translate-x-0 [@media(pointer:fine)]:group-focus-within/gallery:opacity-100 ${
        dir === 1 ? "[@media(pointer:fine)]:translate-x-3" : "[@media(pointer:fine)]:-translate-x-3"
      }`}
    >
      <Icon
        size={22}
        strokeWidth={2.2}
        className={`transition-transform duration-300 ease-out-soft ${dir === 1 ? "group-hover/arrow:translate-x-0.5" : "group-hover/arrow:-translate-x-0.5"}`}
      />
    </button>
  );
}
