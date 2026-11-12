"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import { Fragment } from "react";

export const appleEase = [0.16, 1, 0.3, 1] as const;

type HeadlineTag = "h1" | "h2" | "h3" | "p";

type HeadlineRevealProps = {
  text: string;
  as?: HeadlineTag;
  className?: string;
  id?: string;
  delay?: number;
  /** "mount" plays on page load (hero); "view" plays when scrolled into view. */
  trigger?: "mount" | "view";
};

const tags = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
};

/**
 * Words rise out of a mask and come into focus, one after another.
 * Screen readers get the full sentence once; the split words are hidden from them.
 */
export function HeadlineReveal({
  text,
  as = "h2",
  className,
  id,
  delay = 0,
  trigger = "view",
}: HeadlineRevealProps) {
  const reduceMotion = useReducedMotion();
  const Tag = tags[as];
  const words = text.split(" ");

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07, delayChildren: delay } },
  };

  const word: Variants = reduceMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.4 } } }
    : {
        hidden: { y: "105%", opacity: 0, filter: "blur(10px)" },
        visible: {
          y: "0%",
          opacity: 1,
          filter: "blur(0px)",
          transition: { duration: 1.1, ease: appleEase },
        },
      };

  const play =
    trigger === "mount"
      ? { animate: "visible" }
      : { whileInView: "visible", viewport: { once: true, margin: "0px 0px -12% 0px" } };

  return (
    <Tag className={className} id={id} initial="hidden" variants={container} {...play}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={`${w}-${i}`}>
            <span className="headline-word-mask">
              <motion.span className="headline-word" variants={word}>
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
