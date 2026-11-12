"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { HeadlineReveal } from "@/components/motion/headline-reveal";
import { ScrollFocus } from "@/components/motion/scroll-highlight";
import { Reveal } from "@/components/reveal";
import { services } from "@/lib/site-content";

export function ServicesSection() {
  return (
    <section className="landing-services" id="services" aria-labelledby="services-title">
      <div className="landing-section-shell landing-services-shell">
        <div className="landing-services-intro">
          <HeadlineReveal id="services-title" text="Qué puedes contratar" />
          <p>Desde una pieza para un lanzamiento hasta contenido para publicar cada mes.</p>
        </div>
        <dl>
          {services.map(({ title, description }) => (
            <ScrollFocus key={title}>
              <dt>{title}</dt>
              <dd>{description}</dd>
            </ScrollFocus>
          ))}
        </dl>
      </div>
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
