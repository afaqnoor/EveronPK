"use client";

import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () => import("./features").then((m) => m.default);

/**
 * Motion (Framer Motion) setup: features load lazily, and every animation
 * respects the visitor's "reduce motion" setting automatically.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 36 }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
