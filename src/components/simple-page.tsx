"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";

/** The frame for pages without 3D. */
export function SimplePage({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
