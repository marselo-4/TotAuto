"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { signupsShown } from "@/lib/inauguracion";

type Ctx = { shown: number; setTableCount: (n: number) => void };
const SignupsContext = createContext<Ctx | null>(null);

/** Comparte el recuento entre los contadores de la página y el formulario, que lo refresca al apuntarse. */
export function SignupsProvider({ tableCount, children }: { tableCount: number; children: ReactNode }) {
  const [count, setCount] = useState(tableCount);
  const value = useMemo<Ctx>(
    // El recuento nunca baja en pantalla aunque una lectura posterior llegue con menos
    () => ({ shown: signupsShown(count), setTableCount: (n) => setCount((c) => Math.max(c, n)) }),
    [count],
  );
  return <SignupsContext.Provider value={value}>{children}</SignupsContext.Provider>;
}

export function useSignups() {
  const ctx = useContext(SignupsContext);
  if (!ctx) throw new Error("useSignups fuera de SignupsProvider");
  return ctx;
}

const STEP = 10;

/**
 * Contador de apuntados, siempre en decenas: al entrar en pantalla sube de 10 en 10 (+10, +20, +30…)
 * y, si alguien se apunta y se cruza otra decena, salta a la siguiente.
 * El HTML del servidor ya trae la cifra final (sin JS, buscadores, lectores de pantalla).
 */
export function SignupCounter({ className = "" }: { className?: string }) {
  const { shown } = useSignups();
  const t = useTranslations("pages.inauguration.counter");
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [display, setDisplay] = useState(shown);
  const current = useRef<number | null>(null);

  useEffect(() => {
    if (reduce || !inView) return;
    // Primera vez: arranca en 0. Después (alta nueva): sigue desde donde estaba.
    let n = current.current ?? -STEP;
    const tick = () => {
      n = Math.min(n + STEP, shown);
      current.current = n;
      setDisplay(n);
      if (n >= shown) clearInterval(interval);
    };
    const interval = setInterval(tick, 380);
    const first = setTimeout(tick, 0);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [inView, shown, reduce]);

  const value = reduce ? shown : display;

  return (
    <span ref={ref} className={`inline-flex ${className}`}>
      <span className="sr-only">{t("sr", { count: shown })}</span>
      <span aria-hidden="true" className="inline-flex items-baseline whitespace-nowrap tnum [overflow-wrap:normal]">
        <span className="text-accent">+</span>
        {/* Máscara: cada cifra entra desde abajo y sale por arriba, como un marcador */}
        <span className="relative inline-flex overflow-hidden pb-[0.08em]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              className="inline-block whitespace-nowrap"
              initial={{ y: "85%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-85%", opacity: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              {value}
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </span>
  );
}

/** Punto «en directo» con el texto de lista abierta. */
export function LiveBadge({ className = "" }: { className?: string }) {
  const t = useTranslations("pages.inauguration.counter");
  return (
    <span className={`inline-flex items-center gap-2.5 tag text-fg-muted ${className}`}>
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      {t("live")}
    </span>
  );
}
