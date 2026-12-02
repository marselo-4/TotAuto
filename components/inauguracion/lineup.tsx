"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/reveal";

export type LineupCar = {
  id: string;
  href: string;
  make: string;
  model: string;
  version: string | null;
  year: number;
  powerCv: number | null;
  image: string | null;
  alt: string;
};

/**
 * Lineup de coches: cartel en filas grandes. Con ratón, la foto del coche sigue al cursor sobre la fila
 * activa y las demás se atenúan; en táctil y pantallas pequeñas cada fila lleva su foto.
 * Todo el contenido (marca, modelo, datos) está en el HTML; la foto flotante es un añadido.
 */
export type GuestCar = { make: string; model: string };

const ROW = "grid gap-x-6 gap-y-3 py-6 md:py-8 lg:grid-cols-[4rem_1fr_auto] lg:items-center";
const num = (i: number) => String(i + 1).padStart(2, "0");

function GroupHeading({ eyebrow, title, count }: { eyebrow: string; title: string; count: string }) {
  return (
    <Reveal className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow text-accent">{eyebrow}</p>
        <h3 className="mt-2 font-display text-2xl md:text-3xl">{title}</h3>
      </div>
      <p className="tag text-fg-muted">{count}</p>
    </Reveal>
  );
}

export function Lineup({ cars, guests, pending }: { cars: LineupCar[]; guests: readonly GuestCar[]; pending: number }) {
  const t = useTranslations("pages.inauguration.lineup");
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = reduce ? { duration: 0 } : { stiffness: 260, damping: 28, mass: 0.6 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  function onMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  }

  return (
    <>
    {cars.length > 0 && (
    <>
    <GroupHeading eyebrow={t("inside.eyebrow")} title={t("inside.title")} count={t("count", { count: cars.length })} />
    <div ref={box} className="relative" onPointerMove={onMove} onPointerLeave={() => setActive(null)}>
      <Reveal as="ol" stagger={0.1} className="border-t border-line-strong">
        {cars.map((car, i) => (
          <li key={car.id} className="border-b border-line">
            <Link
              href={car.href}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={`group grid gap-x-6 gap-y-4 py-6 transition-opacity duration-300 md:py-8 lg:grid-cols-[4rem_1fr_auto] lg:items-center ${
                active !== null && active !== i ? "lg:opacity-35" : ""
              }`}
            >
              {car.image && (
                <span className="relative block aspect-[16/9] overflow-hidden rounded-card bg-bg-elev-2 lg:hidden">
                  <Image src={car.image} alt={car.alt} fill sizes="100vw" className="object-cover" />
                </span>
              )}
              <span className="tnum font-display text-sm text-accent lg:text-base">{num(i)}</span>
              <span className="min-w-0">
                <span className="eyebrow block">{car.make}</span>
                <span className="display mt-1 block hyphens-none text-4xl transition-transform duration-500 ease-out md:text-6xl lg:text-7xl lg:group-hover:translate-x-3 lg:group-focus-visible:translate-x-3">
                  {car.model}
                </span>
              </span>
              <span className="flex items-center justify-between gap-6 text-sm text-fg-muted lg:justify-end lg:gap-10">
                <span className="flex gap-4 tnum">
                  <span>{car.year}</span>
                  {car.powerCv && <span>{t("power", { cv: car.powerCv })}</span>}
                </span>
                <span className="inline-flex items-center gap-2 text-accent">
                  {t("view")}
                  <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </Reveal>

      {/* Foto flotante (solo ratón y escritorio): sigue al cursor con un muelle */}
      <motion.div
        aria-hidden="true"
        style={{ x: sx, y: sy }}
        className="pointer-events-none absolute left-0 top-0 z-10 hidden lg:block"
      >
        <motion.div
          initial={false}
          animate={{ opacity: active !== null && cars[active]?.image ? 1 : 0, scale: active !== null ? 1 : 0.92 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative -mt-24 ml-12 aspect-[4/3] w-[22rem] xl:w-[26rem] overflow-hidden rounded-card border border-line-strong bg-bg-elev-2 shadow-2xl shadow-black/60"
        >
          {cars.map(
            (car, i) =>
              car.image && (
                <Image
                  key={car.id}
                  src={car.image}
                  alt=""
                  fill
                  sizes="416px"
                  loading="eager"
                  className={`object-cover transition-opacity duration-300 ${active === i ? "opacity-100" : "opacity-0"}`}
                />
              ),
          )}
        </motion.div>
      </motion.div>
    </div>
    </>
    )}

    {/* Invitados: en el exterior, sin ficha ni datos; solo marca y modelo */}
    <div className={cars.length > 0 ? "mt-16 md:mt-24" : ""}>
      <GroupHeading
        eyebrow={t("outside.eyebrow")}
        title={t("outside.title")}
        count={pending > 0 ? t("outside.count", { count: guests.length, pending }) : t("count", { count: guests.length })}
      />
      <Reveal as="ol" stagger={0.1} className="border-t border-line-strong">
        {guests.map((g, i) => (
          <li key={`${g.make}-${g.model}`} className={`group border-b border-line ${ROW}`}>
            <span className="tnum font-display text-sm text-accent lg:text-base">{num(i)}</span>
            <span className="min-w-0">
              <span className="eyebrow block">{g.make}</span>
              <span className="display mt-1 block hyphens-none text-4xl transition-transform duration-500 ease-out md:text-6xl lg:text-7xl lg:group-hover:translate-x-3">
                {g.model}
              </span>
            </span>
            <span className="tag justify-self-start rounded-sm border border-line-strong px-2.5 py-1 text-fg-muted lg:justify-self-end">
              {t("outside.tag")}
            </span>
          </li>
        ))}
        {Array.from({ length: pending }, (_, k) => (
          <li key={`pending-${k}`} className={`border-b border-dashed border-line-strong ${ROW}`}>
            <span className="tnum font-display text-sm text-fg-faint lg:text-base">{num(guests.length + k)}</span>
            <span className="display block hyphens-none text-4xl text-transparent [-webkit-text-stroke:1px_var(--color-fg-faint)] md:text-6xl lg:text-7xl">
              {t("outside.pending")}
            </span>
            <span className="tag justify-self-start text-fg-faint lg:justify-self-end">{t("outside.pendingTag")}</span>
          </li>
        ))}
      </Reveal>
    </div>
    </>
  );
}
