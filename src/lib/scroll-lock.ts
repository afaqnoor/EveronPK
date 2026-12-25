"use client";

import { useEffect } from "react";
import { getLenis } from "./smooth-scroll";

// Counted so the cart drawer and the mobile menu can't unlock each other.
let locks = 0;
let previous = "";

function lock() {
  if (locks++ > 0) return;
  const html = document.documentElement;
  previous = html.style.overflow;
  html.style.overflow = "hidden";
  getLenis()?.stop();
}

function unlock() {
  if (locks === 0 || --locks > 0) return;
  document.documentElement.style.overflow = previous;
  getLenis()?.start();
}

/** Stops the page behind an overlay from scrolling (native scroll and Lenis). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    lock();
    return unlock;
  }, [locked]);
}
