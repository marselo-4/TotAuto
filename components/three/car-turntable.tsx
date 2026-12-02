"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const CarTurntableScene = dynamic(() => import("./car-turntable-scene").then((m) => m.CarTurntableScene), { ssr: false });

type Mode = "pending" | "high" | "low" | "poster";

/** WebGL disponible y sin «reducir movimiento»; si no, se queda la foto. */
function detect(): Mode {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "poster";
  const c = document.createElement("canvas");
  if (!(c.getContext("webgl2") ?? c.getContext("webgl"))) return "poster";
  return window.innerWidth < 768 ? "low" : "high";
}

// Se detecta una vez en el cliente; en el servidor es "pending" (solo póster).
let cached: Mode | null = null;
const subscribe = () => () => {};
const getMode = () => (cached ??= detect());
const getServerMode = (): Mode => "pending";

type Props = {
  /** Póster y fallback (sin WebGL o con «reducir movimiento»). */
  poster: string;
  posterAlt: string;
  /** `aria-label` de la escena (decorativa, `role="img"`). */
  label: string;
  /** Rótulo «Arrastra para girar». */
  hint: string;
  sizes?: string;
};

/**
 * Maqueta de deportivo girando en una plataforma de estudio. Ocupa todo su contenedor
 * (que debe ser `relative` y con alto propio). El canvas se monta cuando el bloque está
 * a punto de entrar en pantalla y solo renderiza mientras se ve; hasta entonces, la foto.
 */
export function CarTurntable({ poster, posterAlt, label, hint, sizes = "(min-width: 768px) 50vw, 100vw" }: Props) {
  const mode = useSyncExternalStore(subscribe, getMode, getServerMode);
  const can3d = mode === "high" || mode === "low";
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false); // a ≤200 px del viewport: montar (una sola vez)
  const [inView, setInView] = useState(false); // visible: renderizar
  const [pageVisible, setPageVisible] = useState(true);
  const [ready, setReady] = useState(false); // primer fotograma pintado: fundido

  useEffect(() => {
    const el = root.current;
    if (!can3d || !el) return;
    const mount = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        mount.disconnect();
      },
      { rootMargin: "200px" },
    );
    const view = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    mount.observe(el);
    view.observe(el);
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      mount.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [can3d]);

  return (
    <div ref={root} className="absolute inset-0">
      <Image src={poster} alt={posterAlt} fill sizes={sizes} className="object-cover" aria-hidden={ready || undefined} />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg-elev/70 to-transparent" />
      {can3d && near && (
        <div
          className={`absolute inset-0 bg-bg-elev bg-[radial-gradient(ellipse_at_50%_38%,var(--color-bg-elev-2),var(--color-bg-elev)_68%)] transition-opacity duration-700 ease-out ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          <CarTurntableScene
            label={label}
            lowPower={mode === "low"}
            active={inView && pageVisible}
            onReady={() => setReady(true)}
          />
          <p className="eyebrow pointer-events-none absolute bottom-3 left-3 rounded-sm bg-bg/60 px-2.5 py-1.5 backdrop-blur-sm">
            {hint}
          </p>
        </div>
      )}
    </div>
  );
}
