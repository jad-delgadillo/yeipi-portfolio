"use client";

import { Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { brandLogos } from "@/lib/site-content";

const pixelsPerSecond = 40;

export function SelectedClients() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number } | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const group = groupRef.current;
    if (!viewport || !track || !group) return;

    const updateSpeed = () => {
      const width = group.getBoundingClientRect().width;
      track.style.setProperty("--client-marquee-duration", `${width / pixelsPerSecond}s`);
    };

    updateSpeed();
    const resizeObserver = new ResizeObserver(updateSpeed);
    resizeObserver.observe(group);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      viewport.toggleAttribute("data-visible", entry.isIntersecting);
    });
    intersectionObserver.observe(viewport);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !trackRef.current?.getAnimations().length) return;

    dragRef.current = { pointerId: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-dragging", "");
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;

    const animation = trackRef.current?.getAnimations()[0];
    const duration = animation?.effect?.getComputedTiming().duration;
    if (!animation || typeof duration !== "number" || duration <= 0) return;

    const elapsed = Number(animation.currentTime) - (event.clientX - drag.x) * 1000 / pixelsPerSecond;
    animation.currentTime = ((elapsed % duration) + duration) % duration;
    drag.x = event.clientX;
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    event.currentTarget.removeAttribute("data-dragging");
  }

  return (
    <section className="landing-clients" id="clients" aria-labelledby="clients-title">
      <div className="landing-section-shell">
        <div className="landing-clients-header">
          <h2 id="clients-title">Marcas en el portafolio</h2>
          <button
            aria-label={paused ? "Reanudar movimiento de marcas" : "Pausar movimiento de marcas"}
            className="landing-clients-pause"
            onClick={() => setPaused((current) => !current)}
            type="button"
          >
            {paused ? <Play aria-hidden="true" size={15} /> : <Pause aria-hidden="true" size={15} />}
          </button>
        </div>

        <div
          className="landing-clients-marquee"
          data-paused={paused ? "" : undefined}
          onLostPointerCapture={stopDrag}
          onPointerCancel={stopDrag}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={stopDrag}
          ref={viewportRef}
        >
          <div className="landing-client-track" ref={trackRef}>
            {[0, 1].map((copy) => (
              <ul
                aria-hidden={copy === 1 ? true : undefined}
                className="landing-client-logos"
                key={copy}
                ref={copy === 0 ? groupRef : undefined}
                role="list"
              >
                {brandLogos.map(({ name, src, tone }) => (
                  <li data-tone={tone} key={name}>
                    <Image
                      alt={copy === 0 ? name : ""}
                      className="client-marquee-logo"
                      draggable={false}
                      height={96}
                      src={src}
                      width={240}
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
