"use client";

import { Play, X } from "lucide-react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { appleEase, HeadlineReveal } from "@/components/motion/headline-reveal";
import { demoReel, reelCategories } from "@/lib/site-content";

const FPS = 24;

function chapterAt(seconds: number) {
  let label = demoReel.chapters[0].label;
  for (const chapter of demoReel.chapters) {
    if (seconds >= chapter.from) label = chapter.label;
  }
  return label;
}

function timecode(seconds: number) {
  const whole = Math.floor(seconds);
  const mm = String(Math.floor(whole / 60)).padStart(2, "0");
  const ss = String(whole % 60).padStart(2, "0");
  const ff = String(Math.floor((seconds - whole) * FPS)).padStart(2, "0");
  return `${mm}:${ss}:${ff}`;
}

// Same query as the CSS that pins the section: wide screens that allow motion.
const PIN_QUERY = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";

/** 1 while the pinned scroll animation applies, 0 otherwise (as a motion value, so styles never get stuck). */
function usePinned() {
  const pinned = useMotionValue(0);
  useEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    const update = () => pinned.set(query.matches ? 1 : 0);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [pinned]);
  return pinned;
}

function useRange(
  progress: MotionValue<number>,
  pinned: MotionValue<number>,
  [p0, p1]: [number, number],
  [from, to]: [number, number],
) {
  return useTransform([progress, pinned], ([p, on]: number[]) => {
    if (!on) return to;
    const t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
    return from + (to - from) * t;
  });
}

/**
 * The demo reel, framed like a camera viewfinder. On desktop the section pins
 * and the frame settles from a close crop into place while the copy arrives.
 * "Ver con sonido" opens the full reel in a dialog.
 */
export function ReelSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const fullRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState(demoReel.chapters[0].label);
  const pinned = usePinned();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end end"],
  });
  // First half: the section rises in and the frame settles. Second half: hold.
  const frameScale = useRange(scrollYProgress, pinned, [0.1, 0.55], [1.55, 1]);
  const frameRadius = useRange(scrollYProgress, pinned, [0.1, 0.55], [14, 36]);
  const sideOpacity = useRange(scrollYProgress, pinned, [0.42, 0.62], [0, 1]);
  const leftX = useRange(scrollYProgress, pinned, [0.42, 0.62], [-40, 0]);
  const rightX = useRange(scrollYProgress, pinned, [0.42, 0.62], [40, 0]);
  const hudOpacity = useRange(scrollYProgress, pinned, [0.45, 0.6], [0, 1]);

  // Play the muted preview only while it is on screen.
  useEffect(() => {
    const video = previewRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !dialogRef.current?.open) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.2 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  // Timecode, progress and chapter follow the film without re-rendering every frame.
  useEffect(() => {
    const video = previewRef.current;
    if (!video) return;
    let frame = 0;
    const tick = () => {
      const t = video.currentTime;
      if (timecodeRef.current) timecodeRef.current.textContent = timecode(t);
      if (progressRef.current && video.duration) {
        progressRef.current.style.transform = `scaleX(${t / video.duration})`;
      }
      const next = chapterAt(t);
      setChapter((current) => (current === next ? current : next));
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const stop = () => cancelAnimationFrame(frame);
    video.addEventListener("play", start);
    video.addEventListener("pause", stop);
    return () => {
      stop();
      video.removeEventListener("play", start);
      video.removeEventListener("pause", stop);
    };
  }, []);

  function openReel() {
    const dialog = dialogRef.current;
    const full = fullRef.current;
    if (!dialog || !full) return;
    previewRef.current?.pause();
    dialog.showModal();
    full.currentTime = 0;
    void full.play().catch(() => {});
  }

  function closeReel() {
    dialogRef.current?.close();
  }

  return (
    <section
      aria-labelledby="reel-title"
      className="reel-section"
      id="reel"
      ref={sectionRef}
    >
      <div className="reel-sticky">
        <div className="reel-stage">
          <motion.div className="reel-copy" style={{ opacity: sideOpacity, x: leftX }}>
            <p className="reel-eyebrow">{demoReel.title}</p>
            <HeadlineReveal id="reel-title" text="Todo lo que hago, en 37 segundos." />
            <p className="reel-lede">
              Marcas, deporte, autos, bodas y restaurantes. Un vistazo rápido a
              cómo se ve tu historia cuando la cuento yo.
            </p>
            <button className="landing-action reel-cta" onClick={openReel} type="button">
              <Play aria-hidden="true" fill="currentColor" size={15} /> Ver con sonido
            </button>
          </motion.div>

          <motion.div
            className="reel-frame-wrap"
            initial={{ opacity: 0, y: 40 }}
            transition={{ duration: 1.1, ease: appleEase }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            whileInView={{ opacity: 1, y: 0 }}
          >
          <motion.div className="reel-frame" style={{ scale: frameScale, borderRadius: frameRadius }}>
            <video
              aria-hidden="true"
              loop
              muted
              playsInline
              poster={demoReel.poster}
              preload="metadata"
              ref={previewRef}
              tabIndex={-1}
            >
              <source src={demoReel.preview} type="video/mp4" />
            </video>

            <motion.div aria-hidden="true" className="reel-hud" style={{ opacity: hudOpacity }}>
              <div className="reel-hud-top">
                <span className="reel-rec">
                  <span className="reel-rec-dot" /> REC
                </span>
                <span className="reel-timecode" ref={timecodeRef}>
                  00:00:00
                </span>
              </div>
              <div className="reel-hud-bottom">
                <span className="reel-chip">{chapter}</span>
                <span className="reel-progress">
                  <span ref={progressRef} />
                </span>
              </div>
            </motion.div>

            <button
              aria-label="Ver el demo reel con sonido"
              className="reel-frame-play"
              onClick={openReel}
              type="button"
            >
              <span>
                <Play aria-hidden="true" fill="currentColor" size={22} />
              </span>
            </button>
          </motion.div>
          </motion.div>

          <motion.div className="reel-chapters" style={{ opacity: sideOpacity, x: rightX }}>
            <p>En el reel</p>
            <ul>
              {reelCategories.map((category) => (
                <li data-active={category === chapter ? "" : undefined} key={category}>
                  {category}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      <dialog
        aria-label={demoReel.title}
        className="reel-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeReel();
        }}
        onClose={() => {
          fullRef.current?.pause();
          void previewRef.current?.play().catch(() => {});
        }}
        ref={dialogRef}
      >
        <div className="reel-dialog-body">
          <video
            controls
            playsInline
            poster={demoReel.poster}
            preload="none"
            ref={fullRef}
          >
            <source src={demoReel.full} type="video/mp4" />
          </video>
        </div>
        <button aria-label="Cerrar reel" className="reel-dialog-close" onClick={closeReel} type="button">
          <X aria-hidden="true" size={20} />
        </button>
      </dialog>
    </section>
  );
}
