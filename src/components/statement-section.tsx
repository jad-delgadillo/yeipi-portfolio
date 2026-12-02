import { ScrollHighlight } from "@/components/motion/scroll-highlight";

const statement =
  "No busco solamente grabar lo que haces. Busco los momentos que hacen que un lugar, una comunidad o una experiencia se sienta especial, y acerco la cámara a la acción sin quitarle verdad.";

export function StatementSection() {
  return (
    <section aria-label="La mirada" className="statement-section" id="story">
      <div className="statement-shell">
        <ScrollHighlight className="statement-text" text={statement} />
      </div>
    </section>
  );
}
