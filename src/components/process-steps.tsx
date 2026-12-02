"use client";

import { ArrowRight } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { HeadlineReveal } from "@/components/motion/headline-reveal";
import { calLink, process as steps } from "@/lib/site-content";

/**
 * Steps scroll past a pinned media panel. A rail fills as the reader moves
 * through the steps, and the panel switches to the current step's footage.
 */
export function ProcessSteps() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stepsRef,
    offset: ["start 0.55", "end 0.55"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(value * steps.length)));
    if (next !== active) setActive(next);
  });

  return (
    <section className="landing-process" id="process" aria-labelledby="process-title">
      <div className="process-shell">
        <header className="process-head">
          <HeadlineReveal id="process-title" text="Cómo trabajamos" />
          <p>
            Tú conoces tu negocio. Yo te ayudo a encontrar qué vale la pena contar y me encargo
            de convertirlo en contenido.
          </p>
        </header>

        <div className="process-layout">
          <div className="process-steps" ref={stepsRef}>
            <div aria-hidden="true" className="process-rail">
              <motion.div
                className="process-rail-fill"
                style={{ scaleY: reduceMotion ? 1 : scrollYProgress }}
              />
            </div>
            <ol>
              {steps.map((step, index) => (
                <li
                  aria-current={index === active ? "step" : undefined}
                  className="process-step"
                  data-state={index < active ? "done" : index === active ? "active" : "upcoming"}
                  key={step.title}
                >
                  <span aria-hidden="true" className="process-node">
                    {index + 1}
                  </span>
                  <div className="process-step-media-inline" aria-hidden="true">
                    <Image alt="" fill sizes="90vw" src={step.media.poster} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <ul className="process-step-details">
                    {step.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>

          <div aria-hidden="true" className="process-media">
            <div className="process-media-frame">
              {steps.map((step, index) => (
                <ProcessMedia
                  active={index === active}
                  key={step.title}
                  playVideo={!reduceMotion}
                  poster={step.media.poster}
                  video={step.media.video}
                />
              ))}
              <span className="process-media-count">
                {active + 1} de {steps.length}
              </span>
            </div>
          </div>
        </div>

        <a className="landing-action process-action" href="#contact">
          {calLink ? "Agendar una llamada" : "Cotizar proyecto"} <ArrowRight aria-hidden="true" size={18} />
        </a>
      </div>
    </section>
  );
}

function ProcessMedia({
  active,
  playVideo,
  poster,
  video,
}: {
  active: boolean;
  playVideo: boolean;
  poster: string;
  video: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Only the current step's clip plays; the others rest on their poster.
  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    if (active && playVideo) void element.play().catch(() => {});
    else element.pause();
  }, [active, playVideo]);

  return (
    <motion.div
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.06 }}
      className="process-media-item"
      initial={false}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <Image alt="" fill sizes="(max-width: 1100px) 45vw, 520px" src={poster} />
      {playVideo && (
        <video loop muted playsInline poster={poster} preload="none" ref={videoRef}>
          <source src={video} type="video/mp4" />
        </video>
      )}
    </motion.div>
  );
}
