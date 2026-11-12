import { ArrowRight } from "lucide-react";
import { ContactCta } from "@/components/contact-cta";
import { GlassNav } from "@/components/glass-nav";
import { Hero } from "@/components/hero";
import { HeadlineReveal } from "@/components/motion/headline-reveal";
import { ScrollFocus } from "@/components/motion/scroll-highlight";
import { LoadingExperience } from "@/components/loading-experience";
import { ProjectsCarousel } from "@/components/projects-carousel";
import { ProcessTimeline } from "@/components/process-timeline";
import { Reveal } from "@/components/reveal";
import { ServicesSection, ServicesShowcase } from "@/components/services-section";
import { TextReveal } from "@/components/text-reveal";
import { SelectedClients } from "@/components/selected-clients";
import { SiteFooter } from "@/components/site-footer";
import { StatementSection } from "@/components/statement-section";
import { StickySectionNav } from "@/components/sticky-section-nav";
import { WorksList } from "@/components/works-list";
import { process, projects } from "@/lib/site-content";

// These treatments can be restored without rebuilding their components.
const landingSections = {
  intro: false,
  story: false,
  categoryCarousel: false,
  servicesShowcase: false,
  processTimeline: false,
  about: false,
};

const aboutSignals = ["Movimiento", "Personas", "Espacios", "Momentos reales"];

export default function Home() {
  return (
    <main className="min-h-screen">
      {landingSections.intro && <LoadingExperience />}
      <GlassNav />
      <div className="main-content-wrapper">
        <div className="hero-story-container">
          <Hero />

          {landingSections.story && (
            <section className="story-section-wrapper relative" id="story">
              <div className="story-block flex-col md:flex! md:max-w-4xl! md:text-center" aria-labelledby="story-title">
                <div>
                  <p className="eyebrow">La mirada</p>
                  <TextReveal
                    text="Historias que se sienten."
                    className="md:text-7xl! md:font-bold font-medium md:leading-[0.90]! leading-[0.90]!"
                    id="story-title"
                  />
                </div>
                <Reveal delay={0.35}>
                  <p className="story-copy md:text-sm! md:font-extralight!">
                    Personas, movimiento, lugares y pequeños momentos que hacen
                    que una marca tenga personalidad. El objetivo no es mostrar
                    más, sino hacer que alguien quiera estar ahí.
                  </p>
                </Reveal>
              </div>
            </section>
          )}
        </div>

        <SelectedClients />

        <StatementSection />

        <div className="work-section landing-work" id="work">
          {landingSections.categoryCarousel && (
            <>
              <Reveal className="work-heading md:hidden">
                <p className="eyebrow light">En acción</p>
                <h2 id="work-title">Historias con pulso.</h2>
                <p>
                  Negocios, comunidades y experiencias distintas, contadas desde
                  una mirada cercana y cinematográfica.
                </p>
              </Reveal>
              <ProjectsCarousel projects={projects} />
            </>
          )}
          <WorksList />
        </div>

        {landingSections.servicesShowcase ? <ServicesShowcase /> : <ServicesSection />}

        {landingSections.processTimeline ? (
          <section className="process-section" id="process" aria-labelledby="process-title">
            <StickySectionNav />
            <Reveal className="handoff-intro">
              <p className="eyebrow">Cómo trabajamos</p>
              <h2 id="process-title">
                De una idea suelta a una pieza lista para publicar.
              </h2>
              <p>
                Tú conoces tu negocio. Yo te ayudo a encontrar qué vale la pena
                contar y me encargo de convertirlo en contenido.
              </p>
            </Reveal>
            <ProcessTimeline steps={process} />
          </section>
        ) : (
          <section className="landing-process" id="process" aria-labelledby="process-title">
            <div className="landing-section-shell">
              <HeadlineReveal id="process-title" text="Cómo trabajamos" />
              <ol>
                {process.map(({ title, text }, index) => (
                  <li key={title}>
                    <ScrollFocus className="landing-process-step">
                      <span aria-hidden="true" className="landing-process-number">{index + 1}</span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </ScrollFocus>
                  </li>
                ))}
              </ol>
              <a className="landing-action" href="#contact">
                Cotizar proyecto <ArrowRight aria-hidden="true" size={18} />
              </a>
            </div>
          </section>
        )}

        {landingSections.about && (
          <section className="about-section" id="about" aria-labelledby="about-title">
            <div className="about-shell">
              <Reveal className="about-heading">
                <p className="eyebrow">Por qué Yeipi</p>
                <TextReveal
                  accentFromWord={4}
                  id="about-title"
                  mobileBreakAfter={[1, 3]}
                  text="No busco solamente grabar lo que haces."
                />
              </Reveal>

              <Reveal className="about-body" delay={0.18}>
                <div className="about-statement">
                  <p>
                    Me interesa encontrar esos momentos que hacen que un lugar,
                    una comunidad o una experiencia se sienta especial. La cámara
                    se acerca a la acción sin quitarle verdad.
                  </p>
                </div>
                <div className="about-traits">
                  <p className="about-signals-label">Rasgos de la mirada</p>
                  <ol className="about-signals" aria-label="Rasgos de la mirada de Yeipi">
                    {aboutSignals.map((signal, index) => (
                      <li key={signal}>
                        <span className="about-signal-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="about-signal-label">{signal}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            </div>
          </section>
        )}

        <ContactCta />
      </div>

      <SiteFooter />
    </main>
  );
}
