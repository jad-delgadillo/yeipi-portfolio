"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { appleEase, HeadlineReveal } from "@/components/motion/headline-reveal";
import { about, calLink } from "@/lib/site-content";

const facts = [
  { label: "Base", value: "Guadalajara, MX" },
  { label: "Hago", value: "Video y fotografía" },
  { label: "Para", value: "Marcas, eventos y bodas" },
  { label: "Viajo", value: "A donde esté la historia" },
];

/**
 * Who is behind the camera. The portrait opens from a tight crop to the full
 * frame as it scrolls in, so the face lands right as the visitor reads the name.
 */
export function AboutJp() {
  const mediaRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: mediaRef,
    offset: ["start end", "center center"],
  });
  const inset = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const clipPath = useTransform(inset, (v) => `inset(${v}% ${v * 0.8}% ${v}% ${v * 0.8}% round 32px)`);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.22, 1]);

  const rise = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "0px 0px -10% 0px" },
          transition: { duration: 0.9, delay, ease: appleEase },
        };

  return (
    <section aria-labelledby="about-jp-title" className="about-jp" id="about">
      <div className="about-jp-shell">
        <motion.div
          className="about-jp-media"
          ref={mediaRef}
          style={reduceMotion ? undefined : { clipPath }}
        >
          <motion.div className="about-jp-image" style={reduceMotion ? undefined : { scale: imageScale }}>
            <Image
              alt="JP, el videógrafo detrás de el yeipi, con lentes oscuros"
              fill
              priority={false}
              sizes="(min-width: 900px) 44vw, 92vw"
              src={about.photo}
            />
          </motion.div>
        </motion.div>

        <div className="about-jp-copy">
          <motion.p className="about-jp-eyebrow" {...rise(0)}>
            Detrás de la cámara
          </motion.p>
          <HeadlineReveal id="about-jp-title" text="Hola, soy JP." />
          <motion.p className="about-jp-lede" {...rise(0.25)}>
            Grabo y fotografío para marcas, restaurantes, eventos y bodas. Me
            gusta estar cerca de la acción, donde la cámara se siente y la
            historia se cuenta sola.
          </motion.p>
          <motion.p className="about-jp-body" {...rise(0.35)}>
            Cuando trabajamos juntos hablas directo conmigo, desde la primera
            llamada hasta la entrega final.
          </motion.p>

          <motion.dl className="about-jp-facts" {...rise(0.45)}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.a className="about-jp-link" href="#contact" {...rise(0.55)}>
            {calLink ? "Agenda una llamada conmigo" : "Cuéntame tu proyecto"}
            <ArrowRight aria-hidden="true" size={17} />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
