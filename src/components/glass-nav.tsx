"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { brand, calLink } from "@/lib/site-content";
import { appleEase } from "@/components/motion/headline-reveal";

const links = [
  { label: "Reel", href: "#reel" },
  { label: "Proyectos", href: "#work" },
  { label: "Servicios", href: "#services" },
  { label: "Proceso", href: "#process" },
];

/**
 * Translucent bar that slides in once the visitor has scrolled past the hero.
 */
export function GlassNav() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > window.innerHeight * 0.75;
    if (next !== visible) setVisible(next);
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.header
          animate={{ y: 0, opacity: 1 }}
          className="glass-nav"
          exit={{ y: "-100%", opacity: 0 }}
          initial={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.5, ease: appleEase }}
        >
          <div className="glass-nav-inner">
            <a className="glass-nav-brand" href="#top">
              {brand.name}
            </a>
            <nav aria-label="Secciones">
              {links.map(({ label, href }) => (
                <a href={href} key={href}>
                  {label}
                </a>
              ))}
            </nav>
            <a className="glass-nav-cta" href="#contact">
              {calLink ? "Agendar" : "Cotizar"}
            </a>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
