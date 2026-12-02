"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { appleEase, HeadlineReveal } from "@/components/motion/headline-reveal";
import { brand, calLink, heroVideo } from "@/lib/site-content";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const reduceMotion = useReducedMotion();

  // As the hero scrolls away, the frame settles back and the copy lifts out.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const frameScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const frameRadius = useTransform(scrollYProgress, [0, 1], [38, 64]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const copyY = useTransform(scrollYProgress, [0, 0.7], [0, -90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void video.play().catch(() => {});
  }, []);

  function toggleVideo() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  const enter = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.4, delay } }
      : {
          initial: { opacity: 0, y: 18, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 1, delay, ease: appleEase },
        };

  return (
    <section className="hero-shell landing-hero" id="top" aria-labelledby="hero-title" ref={sectionRef}>
      <motion.div
        className="hero-section"
        style={reduceMotion ? undefined : { scale: frameScale, borderRadius: frameRadius }}
      >
        <motion.div
          aria-hidden="true"
          className="hero-media"
          style={reduceMotion ? undefined : { scale: mediaScale }}
        >
          <motion.video
            animate={{ opacity: 1, scale: 1 }}
            initial={reduceMotion ? false : { opacity: 0, scale: 1.08 }}
            loop
            muted
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            playsInline
            poster={heroVideo.poster}
            preload="none"
            ref={videoRef}
            transition={{ duration: 2.2, ease: appleEase }}
          >
            <source src={heroVideo.src} type="video/mp4" />
          </motion.video>
          <div className="hero-scrim" />
        </motion.div>

        <div className="hero-content landing-hero-content">
          <motion.header className="landing-hero-nav" {...enter(0.1)}>
            <a href="#top">{brand.name}</a>
            <nav aria-label="Navegación principal">
              <a href="#reel">Reel</a>
              <a href="#work">Proyectos</a>
              <a href="#services">Servicios</a>
              <a href="#contact">Contacto</a>
            </nav>
          </motion.header>

          <motion.div
            className="landing-hero-copy"
            style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
          >
            <HeadlineReveal
              as="h1"
              delay={0.35}
              id="hero-title"
              text="Historias reales, hechas cine."
              trigger="mount"
            />
            <motion.p {...enter(0.95)}>
              Producción de video y fotografía para marcas, eventos y bodas. Desde Guadalajara.
            </motion.p>
            <motion.div className="landing-hero-actions" {...enter(1.1)}>
              <a className="landing-action" href="#contact">
                {calLink ? "Agendar llamada" : "Cotizar proyecto"} <ArrowRight aria-hidden="true" size={17} />
              </a>
              <a className="landing-hero-work" href="#reel">
                <Play aria-hidden="true" fill="currentColor" size={13} /> Ver el reel
              </a>
            </motion.div>
          </motion.div>

          <motion.button
            aria-label={isPlaying ? "Pausar video de portada" : "Reproducir video de portada"}
            className="landing-hero-motion"
            onClick={toggleVideo}
            type="button"
            {...enter(1.3)}
          >
            {isPlaying ? <Pause aria-hidden="true" size={17} /> : <Play aria-hidden="true" size={17} />}
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
