"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Entrada en perspectiva ligada al scroll: el bloque llega tumbado hacia atrás y se endereza
 * mientras sube por la pantalla (profundidad 3D con CSS, sin WebGL). Pensado para una imagen o
 * panel grande por página; no lo combines con <Reveal> sobre el mismo nodo.
 * No oculta nada: sin JS o con «reducir movimiento» el contenido está tal cual.
 */
export function PerspectiveReveal({
  children,
  className = "",
  tilt = 16,
}: {
  children: ReactNode;
  className?: string;
  /** Grados de inclinación inicial (eje X). */
  tilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Si ya está en pantalla al cargar, se queda como está (no hay salto)
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      gsap.fromTo(
        el,
        { rotateX: tilt, scale: 0.92, y: 48, transformPerspective: 1200, transformOrigin: "50% 100%" },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 100%", end: "top 45%", scrub: 0.6 },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
