"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/**
 * Inclinación 3D ligera (CSS, sin WebGL): la tarjeta gira unos grados hacia el cursor y un brillo
 * sigue al ratón. Solo con ratón; en táctil y con «reducir movimiento» es un contenedor normal.
 * El nodo inclinado es propio de este componente: no lo animes también con GSAP (p. ej. no lo uses
 * como hijo directo de un <Reveal stagger>; envuélvelo en su <li>).
 */
export function Tilt({
  children,
  className = "",
  max = 5,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  /** Grados máximos de giro en cada eje. */
  max?: number;
  glare?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const on = useMotionValue(0);
  const spring = { stiffness: 220, damping: 22, mass: 0.5 };
  const srx = useSpring(rx, spring);
  const sry = useSpring(ry, spring);
  const son = useSpring(on, { stiffness: 180, damping: 26 });
  const glareBg = useMotionTemplate`radial-gradient(28rem circle at ${gx}% ${gy}%, rgba(243,241,236,0.10), transparent 60%)`;

  if (reduce) return <div className={className}>{children}</div>;

  function onMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * max);
    rx.set((0.5 - py) * 2 * max);
    gx.set(px * 100);
    gy.set(py * 100);
    on.set(1);
  }
  function onLeave() {
    rx.set(0);
    ry.set(0);
    on.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      {glare && (
        <motion.span
          aria-hidden="true"
          style={{ background: glareBg, opacity: son }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        />
      )}
    </motion.div>
  );
}
