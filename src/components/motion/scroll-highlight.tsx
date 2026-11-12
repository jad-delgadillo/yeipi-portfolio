"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { useRef } from "react";
import type React from "react";

type ScrollHighlightProps = {
  text: string;
  className?: string;
  id?: string;
};

/**
 * Text that lights up word by word as it scrolls through the viewport.
 */
export function ScrollHighlight({ text, className, id }: ScrollHighlightProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });

  if (reduceMotion) {
    return (
      <p className={className} id={id} ref={ref}>
        {text}
      </p>
    );
  }

  const words = text.split(" ");

  return (
    <p className={className} id={id} ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Word
            key={`${word}-${i}`}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
            trailingSpace={i < words.length - 1}
          >
            {word}
          </Word>
        ))}
      </span>
    </p>
  );
}

function Word({
  children,
  progress,
  range,
  trailingSpace,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  trailingSpace: boolean;
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);

  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>
      {trailingSpace ? " " : null}
    </>
  );
}

/**
 * A block that brightens from dim to full as it reaches the reading line.
 */
export function ScrollFocus({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "start 0.6"],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.22, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [18, 0]);

  return (
    <motion.div
      className={className}
      ref={ref}
      style={reduceMotion ? undefined : { opacity, y }}
    >
      {children}
    </motion.div>
  );
}
