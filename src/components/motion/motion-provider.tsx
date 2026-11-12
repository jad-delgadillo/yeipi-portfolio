"use client";

import type React from "react";
import { MotionConfig } from "motion/react";

// Honors the visitor's "reduce motion" setting for every Motion animation.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
