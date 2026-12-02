"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { appleEase, HeadlineReveal } from "@/components/motion/headline-reveal";
import { projects, selectedWorks } from "@/lib/site-content";

const ALL_FILTER = "Todos";
const filters = [ALL_FILTER, ...projects.map(({ title }) => title)];

function slideOffset(rail: HTMLDivElement, index: number) {
  const slide = rail.children[index] as HTMLElement;
  return slide.offsetLeft - (rail.clientWidth - slide.offsetWidth) / 2;
}

export function WorksList() {
  const [filter, setFilter] = useState(ALL_FILTER);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState<(typeof selectedWorks)[number] | null>(null);
  const [videoError, setVideoError] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{ startX: number; startScroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const works = filter === ALL_FILTER
    ? selectedWorks
    : selectedWorks.filter(({ projectType }) => projectType === filter);
  const activeWork = works[activeIndex];

  function selectSlide(index: number) {
    const rail = railRef.current;
    if (!rail || index < 0 || index >= rail.children.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({
      left: slideOffset(rail, index),
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    const rail = railRef.current;
    if (!rail?.firstElementChild) return;
    const observer = new ResizeObserver(() => {
      const current = Array.from(rail.children).findIndex((slide) => slide.hasAttribute("data-active"));
      if (current >= 0) {
        rail.scrollTo({ left: slideOffset(rail, current), behavior: "instant" });
      }
    });
    observer.observe(rail);
    observer.observe(rail.firstElementChild);
    return () => observer.disconnect();
  }, [filter]);

  function nearestSlide(rail: HTMLDivElement) {
    let nearest = 0;
    for (let index = 1; index < rail.children.length; index += 1) {
      if (Math.abs(rail.scrollLeft - slideOffset(rail, index)) >=
        Math.abs(rail.scrollLeft - slideOffset(rail, nearest))) break;
      nearest = index;
    }
    return nearest;
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const rail = event.currentTarget;
    if (event.target === rail && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      rail.querySelector<HTMLButtonElement>("[data-active] button")?.click();
      return;
    }

    let index: number;
    switch (event.key) {
      case "ArrowLeft": index = activeIndex - 1; break;
      case "ArrowRight": index = activeIndex + 1; break;
      case "Home": index = 0; break;
      case "End": index = works.length - 1; break;
      default: return;
    }
    event.preventDefault();
    if (index < 0 || index >= works.length || index === activeIndex) return;
    rail.focus({ preventScroll: true });
    selectSlide(index);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || works.length < 2) return;
    dragRef.current = {
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      moved: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;

    const distance = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(distance) < 6) return;

    const rail = event.currentTarget;
    if (!drag.moved) {
      drag.moved = true;
      suppressClick.current = true;
      rail.setPointerCapture(event.pointerId);
      rail.setAttribute("data-dragging", "");
    }
    rail.scrollLeft = drag.startScroll - distance;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag?.moved) return;

    const rail = event.currentTarget;
    const index = nearestSlide(rail);
    rail.removeAttribute("data-dragging");
    selectSlide(index);
  }

  function openVideo(work: (typeof selectedWorks)[number], opener: HTMLButtonElement) {
    openerRef.current = opener;
    setVideoError(false);
    setPlaying(work);
    dialogRef.current?.showModal();
  }

  return (
    <section className="works-reels" id="all-projects" aria-labelledby="works-reels-title">
      <header className="works-reels-header">
        <HeadlineReveal id="works-reels-title" text="Todos los proyectos" />
        <div className="works-reels-filters" role="group" aria-label="Filtrar por categoría">
          {filters.map((category) => (
            <button
              aria-pressed={filter === category}
              key={category}
              onClick={() => {
                if (category === filter) return;
                setFilter(category);
                setActiveIndex(0);
              }}
              type="button"
            >
              {filter === category && (
                <motion.span
                  aria-hidden="true"
                  className="works-reels-filter-pill"
                  layoutId="works-filter-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className="works-reels-filter-label">{category}</span>
            </button>
          ))}
        </div>
      </header>

      {activeWork ? (
        <>
          <div className="works-reels-stage">
            <div
              aria-label="Carrusel de proyectos"
              aria-roledescription="carrusel"
              className="works-reels-track"
              key={filter}
              onKeyDown={handleKeys}
              onPointerCancel={endDrag}
              onPointerDown={startDrag}
              onPointerLeave={(event) => {
                if (!dragRef.current?.moved) endDrag(event);
              }}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onScroll={(event) => setActiveIndex(nearestSlide(event.currentTarget))}
              ref={railRef}
              role="group"
              tabIndex={0}
            >
              {works.map((work, index) => {
                const distance = index - activeIndex;
                const active = distance === 0;

                return (
                  <div
                    className="works-reel-slide"
                    data-active={active ? "" : undefined}
                    data-side={distance < 0 ? "left" : distance > 0 ? "right" : undefined}
                    data-distant={Math.abs(distance) > 1 ? "" : undefined}
                    key={work.id}
                  >
                    <button
                      aria-label={active ? `Reproducir ${work.title}` : `Centrar ${work.title}`}
                      className="works-reel-cover"
                      onClick={(event) => {
                        if (suppressClick.current && event.detail > 0) return;
                        if (active) openVideo(work, event.currentTarget);
                        else {
                          selectSlide(index);
                          railRef.current?.focus({ preventScroll: true });
                        }
                      }}
                      tabIndex={active ? 0 : -1}
                      type="button"
                    >
                      <Image
                        alt=""
                        draggable={false}
                        fill
                        sizes="(max-width: 600px) 55vw, 280px"
                        src={work.posterSrc}
                      />
                      {active && (
                        <>
                          <span className="works-reel-play" aria-hidden="true">
                            <Play fill="currentColor" size={22} />
                          </span>
                          <span className="works-reel-duration">{work.duration.toLowerCase()}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="works-reels-caption">
            <button
              aria-label="Proyecto anterior"
              className="works-reels-control"
              disabled={activeIndex === 0}
              onClick={() => selectSlide(activeIndex - 1)}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={22} />
            </button>

            <div className="works-reels-meta" aria-live="polite" aria-atomic="true">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  key={activeWork.id}
                  transition={{ duration: 0.35, ease: appleEase }}
                >
                  <p className="works-reels-category">{activeWork.projectType}</p>
                  <h3>{activeWork.title}</h3>
                </motion.div>
              </AnimatePresence>
              <p className="works-reels-position">{activeIndex + 1} / {works.length}</p>
            </div>

            <button
              aria-label="Proyecto siguiente"
              className="works-reels-control"
              disabled={activeIndex === works.length - 1}
              onClick={() => selectSlide(activeIndex + 1)}
              type="button"
            >
              <ChevronRight aria-hidden="true" size={22} />
            </button>
          </div>
        </>
      ) : (
        <p className="works-reels-empty" role="status">Todavía no hay proyectos en esta categoría.</p>
      )}

      <div className="landing-work-action">
        <a className="landing-action" href="#contact">
          Cotizar proyecto <ArrowRight aria-hidden="true" size={18} />
        </a>
      </div>

      <dialog
        aria-labelledby="works-reel-video-title"
        className="works-reel-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => {
          setPlaying(null);
          openerRef.current?.focus({ preventScroll: true });
        }}
        ref={dialogRef}
      >
        <div className="works-reel-player">
          <div className="works-reel-player-header">
            <h3 id="works-reel-video-title">{playing?.title}</h3>
            <button
              aria-label="Cerrar video"
              className="works-reels-control"
              onClick={() => dialogRef.current?.close()}
              type="button"
            >
              <X aria-hidden="true" size={22} />
            </button>
          </div>
          {playing && (
            <video
              aria-label={playing.title}
              autoPlay
              controls
              key={playing.id}
              onError={() => setVideoError(true)}
              playsInline
              poster={playing.posterSrc}
              src={playing.videoSrc}
            />
          )}
          {videoError && <p role="alert">No se pudo cargar el video. Cierra el reproductor e inténtalo de nuevo.</p>}
        </div>
      </dialog>
    </section>
  );
}
