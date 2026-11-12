import Image from "next/image";
import { brandLogos } from "@/lib/site-content";

export function SelectedClients() {
  return (
    <section className="landing-clients" id="clients" aria-labelledby="clients-title">
      <div className="landing-section-shell">
        <h2 id="clients-title">Marcas en el portafolio</h2>
        <ul className="landing-client-logos">
          {brandLogos.map(({ name, src, tone }) => (
            <li data-tone={tone} key={name}>
              <Image alt={name} className="client-marquee-logo" height={96} src={src} width={240} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
