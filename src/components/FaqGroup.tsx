"use client";

import { useEffect, useRef } from "react";

/**
 * Keeps one FAQ answer open at a time. The <details> share a `name`, which modern browsers already
 * treat as an exclusive group; this does the same for browsers that don't support that yet.
 */
export function FaqGroup({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // "toggle" doesn't bubble, so listen in the capture phase
    const onToggle = (e: Event) => {
      const opened = e.target;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
      el.querySelectorAll("details[open]").forEach((d) => d !== opened && ((d as HTMLDetailsElement).open = false));
    };
    el.addEventListener("toggle", onToggle, true);
    return () => el.removeEventListener("toggle", onToggle, true);
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
