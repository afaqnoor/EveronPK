"use client";

import { useEffect } from "react";

/**
 * Taps made before the app's JavaScript has started.
 *
 * Every page is pre-rendered HTML, and the app's JavaScript (which makes the buttons work) starts a
 * moment later, on a slow phone connection several seconds later (see scripts/defer-hydration.mjs).
 * A tap on "Add to cart" in that gap used to be silently lost.
 *
 * EARLY_TAPS_SCRIPT runs inline in <head>, before anything is shown. Until the app is ready it holds
 * on to every button tap, marks the button as busy (see button[data-queued] in globals.css), and
 * stops the tap from doing anything else (for example submitting a form the old-fashioned way).
 * <HydrationReady /> (last in the layout, so it runs after the whole page has come alive) then
 * replays those taps, in order, on the now-working buttons. Links need none of this: they work as
 * ordinary links either way.
 */
export const EARLY_TAPS_SCRIPT = `(function(){var w=window,d=document,q=[];
function h(e){if(w.__evReady)return;var t=e.target,b=t&&t.closest?t.closest("button"):null;if(!b||b.disabled)return;
e.preventDefault();e.stopImmediatePropagation();q.push(b);b.setAttribute("data-queued","");b.setAttribute("aria-busy","true")}
d.addEventListener("click",h,true);
w.__evFlush=function(){if(w.__evReady)return;w.__evReady=1;d.removeEventListener("click",h,true);
(function next(){var b=q.shift();if(!b)return;b.removeAttribute("data-queued");b.removeAttribute("aria-busy");if(b.isConnected&&!b.disabled)b.click();setTimeout(next,0)})()}})()`;

declare global {
  interface Window {
    __evFlush?: () => void;
  }
}

export function HydrationReady() {
  useEffect(() => {
    // after the current commit, so every component's own effects have run first
    const t = setTimeout(() => window.__evFlush?.(), 0);
    return () => clearTimeout(t);
  }, []);
  return null;
}
