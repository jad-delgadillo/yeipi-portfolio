"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { appleEase, HeadlineReveal } from "@/components/motion/headline-reveal";
import { Reveal } from "@/components/reveal";
import { services } from "@/lib/site-content";

type Service = (typeof services)[number];

export function ServicesSection() {
  const trackRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const skipFocusRestore = useRef(false);
  const [openService, setOpenService] = useState<Service | null>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });
  const reduceMotion = useReducedMotion();

  function updateEdges() {
    const track = trackRef.current;
    if (!track) return;
    setEdges({
      atStart: track.scrollLeft <= 4,
      atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - 4,
    });
  }

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);

  function page(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function openDetails(service: Service, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setOpenService(service);
    dialogRef.current?.showModal();
  }

  function quote(service: Service) {
    skipFocusRestore.current = true;
    dialogRef.current?.close();
    window.dispatchEvent(new CustomEvent("contact:prefill", { detail: { service: service.title } }));
    document.getElementById("contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  const cardVariants = {
    hidden: { opacity: 0, x: reduceMotion ? 0 : 80 },
    visible: (index: number) => ({
      opacity: 1,
      x: 0,
      transition: { duration: 0.9, delay: index * 0.08, ease: appleEase },
    }),
  };

  return (
    <section className="landing-services" id="services" aria-labelledby="services-title">
      <div className="services-gallery-head">
        <div className="landing-services-intro">
          <HeadlineReveal id="services-title" text="Qué puedes contratar" />
          <p>Desde una pieza para un lanzamiento hasta contenido para publicar cada mes.</p>
        </div>
        <div className="services-gallery-controls">
          <button
            aria-label="Servicios anteriores"
            className="services-gallery-arrow"
            disabled={edges.atStart}
            onClick={() => page(-1)}
            type="button"
          >
            <ChevronLeft aria-hidden="true" size={22} />
          </button>
          <button
            aria-label="Más servicios"
            className="services-gallery-arrow"
            disabled={edges.atEnd}
            onClick={() => page(1)}
            type="button"
          >
            <ChevronRight aria-hidden="true" size={22} />
          </button>
        </div>
      </div>

      <motion.ul
        className="services-gallery-track"
        initial="hidden"
        onScroll={updateEdges}
        ref={trackRef}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        whileInView="visible"
      >
        {services.map((service, index) => (
          <motion.li className="service-card" custom={index} key={service.title} variants={cardVariants}>
            <Image
              alt=""
              className="service-card-image"
              fill
              sizes="(max-width: 600px) 80vw, 380px"
              src={service.image}
            />
            <div className="service-card-copy">
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
            <button
              aria-haspopup="dialog"
              aria-label={`Ver detalles de ${service.title}`}
              className="service-card-open"
              onClick={(event) => openDetails(service, event.currentTarget)}
              type="button"
            >
              <Plus aria-hidden="true" size={22} strokeWidth={2.2} />
            </button>
          </motion.li>
        ))}
      </motion.ul>

      <dialog
        aria-labelledby="service-dialog-title"
        className="service-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => {
          setOpenService(null);
          if (!skipFocusRestore.current) openerRef.current?.focus({ preventScroll: true });
          skipFocusRestore.current = false;
        }}
        ref={dialogRef}
      >
        {openService && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="service-dialog-panel"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
            key={openService.title}
            transition={{ duration: 0.55, ease: appleEase }}
          >
            <button
              aria-label="Cerrar detalles"
              className="service-dialog-close"
              onClick={() => dialogRef.current?.close()}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
            <div className="service-dialog-media">
              <Image alt="" fill sizes="(max-width: 800px) 100vw, 760px" src={openService.image} />
            </div>
            <div className="service-dialog-body">
              <h3 id="service-dialog-title">{openService.title}</h3>
              <p className="service-dialog-lead">{openService.description}</p>
              <div className="service-dialog-facts">
                <div>
                  <h4>Ideal para</h4>
                  <p>{openService.ideal}</p>
                </div>
                <div>
                  <h4>Qué incluye</h4>
                  <ul>
                    {openService.includes.map((item) => (
                      <li key={item}>
                        <Check aria-hidden="true" size={16} strokeWidth={2.4} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Tiempo de entrega</h4>
                  <p>{openService.turnaround}</p>
                </div>
              </div>
              <button className="landing-action" onClick={() => quote(openService)} type="button">
                Cotizar este servicio <ArrowRight aria-hidden="true" size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </dialog>
    </section>
  );
}

export function ServicesShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      className="services-section"
      id="services"
      aria-labelledby="services-title"
    >
      <Reveal className="services-intro">
        <p className="eyebrow">Qué puedes contratar</p>
        <h2 id="services-title">
          <span className="services-title-line">Una forma de</span>{" "}
          <span className="services-title-accent">contar lo que ya</span>{" "}
          <span className="services-title-line">está pasando.</span>
        </h2>
        <p className="services-intro-copy">
          No necesitas llegar con una lista de tomas. Podemos partir de tu
          negocio, una fecha o una necesidad concreta y convertirla en una
          pieza con intención.
        </p>
      </Reveal>

      <div className="services-desktop-split">
        <div className="services-list-side">
          {services.map((service, index) => {
            const isActive = activeIndex === index;

            return (
              <button
                aria-expanded={isActive}
                className={`service-list-item ${isActive ? "is-active" : ""}`}
                key={service.title}
                onClick={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                type="button"
              >
                <span className="service-item-header">
                  <span className="service-num">{service.number}</span>
                  <span className="service-title">{service.title}</span>
                </span>
                <span className="service-desc-wrapper">
                  <span className="service-desc">{service.description}</span>
                  <span className="service-ideal">Ideal para: {service.ideal}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="services-image-side" aria-hidden="true">
          <div className="services-sticky-image-container">
            {services.map((service, index) => (
              <Image
                alt=""
                className={`service-sticky-image ${activeIndex === index ? "is-visible" : ""}`}
                fill
                key={service.title}
                sizes="36vw"
                src={service.image}
              />
            ))}
            <div className="service-sticky-image-scrim" />
            <span className="service-sticky-label">
              {services[activeIndex].number} / {services[activeIndex].title}
            </span>
          </div>
        </div>
      </div>

      <div className="services-mobile-list">
        {services.map((service) => (
          <article className="service-mobile-card" key={service.title}>
            <span className="service-mobile-number">{service.number}</span>
            <div className="service-mobile-copy">
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
            <a
              aria-label={`Cotizar ${service.title}`}
              className="service-mobile-action"
              href="#contact"
            >
              <span className="service-mobile-action-icon">
                <ArrowUpRight aria-hidden="true" strokeWidth={1.8} />
              </span>
              <span className="service-mobile-action-label">Cotizar</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
