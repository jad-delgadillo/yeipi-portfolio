"use client";

import { ArrowRight, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { CalEmbed } from "@/components/cal-embed";
import { HeadlineReveal } from "@/components/motion/headline-reveal";
import { brand, calLink } from "@/lib/site-content";

const showBookingOption = false;

export function ContactCta() {
  return calLink ? <BookingCta /> : <EmailCta />;
}

/** Book a call straight into JP's calendar. */
function BookingCta() {
  const [service, setService] = useState<string>();

  // "Cotizar este servicio" in the services section passes the service along to the booking.
  useEffect(() => {
    function prefill(event: Event) {
      const picked = (event as CustomEvent<{ service?: string }>).detail?.service;
      if (picked) setService(picked);
    }
    window.addEventListener("contact:prefill", prefill);
    return () => window.removeEventListener("contact:prefill", prefill);
  }, []);

  return (
    <section className="contact-cta-section landing-contact booking" id="contact" aria-labelledby="contact-title">
      <div className="booking-shell">
        <div className="booking-intro">
          <HeadlineReveal id="contact-title" text="Hablemos de tu proyecto." />
          <p>
            Elige un horario y platicamos de lo que quieres producir, para cuándo
            y con qué presupuesto. Sin compromiso.
          </p>
          {service && (
            <p className="booking-service">
              Servicio: <strong>{service}</strong>
            </p>
          )}
        </div>

        <CalEmbed calLink={calLink} notes={service ? `Me interesa: ${service}.` : undefined} />

        <p className="booking-alt">
          ¿Prefieres escribir? <a href={`mailto:${brand.email}`}>{brand.email}</a> · Guadalajara, México ·
          Disponible para viajar.
        </p>
      </div>
    </section>
  );
}

/** Fallback while there is no booking link: a short note that opens the visitor's email app. */
function EmailCta() {
  const [draft, setDraft] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");
  const projectRef = useRef<HTMLTextAreaElement>(null);

  // "Cotizar este servicio" in the services section starts the message for the visitor.
  useEffect(() => {
    function prefill(event: Event) {
      const service = (event as CustomEvent<{ service?: string }>).detail?.service;
      const field = projectRef.current;
      if (!field || !service) return;
      const line = `Me interesa: ${service}.`;
      if (!field.value.includes(line)) field.value = field.value ? `${line}\n${field.value}` : `${line} `;
      field.setCustomValidity("");
      setDraft("");
      field.focus({ preventScroll: true });
      field.setSelectionRange(field.value.length, field.value.length);
    }
    window.addEventListener("contact:prefill", prefill);
    return () => window.removeEventListener("contact:prefill", prefill);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const project = String(fields.get("project") ?? "").trim();

    if (!name || !project) {
      const field = form.elements.namedItem(!name ? "name" : "project") as
        HTMLInputElement | HTMLTextAreaElement;
      field.setCustomValidity(!name ? "Escribe tu nombre." : "Cuéntame un poco sobre tu proyecto.");
      field.reportValidity();
      return;
    }

    const subject = `Cotización de proyecto · ${name}`;
    const body = `Hola, Yeipi. Soy ${name}.\n\n${project}`;
    setDraft(`Para: ${brand.email}\nAsunto: ${subject}\n\n${body}`);
    setCopyStatus("idle");
    window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("manual");
    }
  }

  return (
    <section className="contact-cta-section landing-contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-cta-shell">
        <div className="landing-contact-intro">
          <HeadlineReveal id="contact-title" text="Cuéntame tu proyecto" />
          <p>Comparte qué quieres producir y para cuándo. Con eso podemos hablar de ideas, tiempos y presupuesto.</p>
          <a className="landing-email" href={`mailto:${brand.email}`}>{brand.email}</a>
          {showBookingOption && (
            <a href={`mailto:${brand.email}?subject=${encodeURIComponent("Quiero agendar una llamada")}`}>
              Solicitar una llamada por correo
            </a>
          )}
          <p>Guadalajara, México · Disponible para viajar.</p>
        </div>

        <form
          className="contact-form"
          method="post"
          onInput={() => {
            setDraft("");
            setCopyStatus("idle");
          }}
          onSubmit={handleSubmit}
        >
          <div className="contact-form-row">
            <label htmlFor="contact-name">Tu nombre</label>
            <input
              autoComplete="name"
              id="contact-name"
              maxLength={100}
              name="name"
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              required
              type="text"
            />
          </div>

          <div className="contact-form-row">
            <label htmlFor="contact-project">¿Qué quieres producir?</label>
            <textarea
              aria-describedby="contact-project-hint"
              id="contact-project"
              maxLength={1000}
              name="project"
              ref={projectRef}
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              required
              rows={3}
            />
            <p id="contact-project-hint">Si ya tienes una fecha o presupuesto, inclúyelos aquí.</p>
          </div>

          <div className="contact-form-actions">
            <button aria-describedby="contact-email-hint" type="submit">
              Abrir borrador de correo <ArrowRight aria-hidden="true" size={18} />
            </button>
            <p id="contact-email-hint">Revísalo y envíalo desde tu aplicación de correo.</p>
          </div>

          {draft && (
            <div className="contact-draft">
              <p role="status">
                {copyStatus === "copied"
                  ? "Mensaje copiado. Pégalo en un correo para enviarlo."
                  : "Si tu aplicación de correo no se abrió, puedes copiar el mensaje."}
              </p>
              <button onClick={copyDraft} type="button">
                <Copy aria-hidden="true" size={16} /> Copiar mensaje
              </button>
              {copyStatus === "manual" && (
                <textarea
                  aria-label="Mensaje preparado para copiar"
                  onFocus={(event) => event.currentTarget.select()}
                  readOnly
                  rows={5}
                  value={draft}
                />
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
