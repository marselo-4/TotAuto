"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fondo del hero: la foto se aleja y se oscurece al bajar (parallax ligado al scroll). */
export function HeroBackdrop({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced()) return;
      gsap.fromTo(
        el,
        { yPercent: 0, scale: 1.08 },
        {
          yPercent: 14,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top top", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="absolute inset-0 will-change-transform">
      {children}
    </div>
  );
}

/**
 * Cinta de palabras en bucle. Decorativa (aria-hidden): acelera y cambia de sentido con el scroll.
 * Con «reducir movimiento» se queda quieta. `size="sm"` para cintas secundarias (páginas interiores).
 * Una por página como mucho: es el gesto de la casa, no un separador.
 */
export function Marquee({ words, size = "lg", className = "" }: { words: string[]; size?: "lg" | "sm"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = ref.current?.querySelector<HTMLElement>("[data-track]");
      if (!track || reduced()) return;
      // La pista lleva el contenido dos veces: mover -50 % y repetir no deja costura
      const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
      // Margen de tiempo hacia atrás para que pueda rodar al revés al subir
      loop.totalTime(28 * 500);
      const st = ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          const dir = v < 0 ? -1 : 1;
          gsap.to(loop, {
            timeScale: dir * (1 + Math.min(Math.abs(v) / 350, 5)),
            duration: 0.25,
            overwrite: true,
            // Al parar el scroll vuelve a su paso, en el último sentido
            onComplete: () => gsap.to(loop, { timeScale: dir, duration: 1.2, overwrite: true }),
          });
        },
      });
      return () => st.kill();
    },
    { scope: ref },
  );

  const run = (
    <span className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className={`display ${size === "sm" ? "px-5 text-3xl md:px-8 md:text-5xl" : "px-6 text-5xl md:px-10 md:text-7xl"} ${i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--color-line-strong)]" : ""}`}>
            {w}
          </span>
          <span className="h-2 w-2 rotate-45 bg-accent" />
        </span>
      ))}
    </span>
  );

  return (
    <div ref={ref} aria-hidden="true" className={`overflow-hidden border-y border-line ${size === "sm" ? "py-4 md:py-6" : "py-6 md:py-8"} ${className}`}>
      <div data-track className="flex w-max whitespace-nowrap will-change-transform">
        {run}
        {run}
        {run}
        {run}
      </div>
    </div>
  );
}
