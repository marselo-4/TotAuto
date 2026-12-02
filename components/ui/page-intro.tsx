import { SplitReveal } from "@/components/ui/split-reveal";
import { Reveal } from "@/components/ui/reveal";

/**
 * Cabecera de las páginas interiores: el hero de inauguración sin foto. Eyebrow en acento, titular
 * fluido, un resplandor champán muy tenue y un filete que se dibuja al cargar (solo CSS, con
 * @starting-style: sin JS ni soporte, el filete está puesto desde el principio).
 * El tamaño del titular baja un escalón con títulos largos (fichas de modelo, legales).
 */
export function PageIntro({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  const size =
    title.length > 44
      ? "text-[clamp(2rem,4.6vw,4.25rem)]"
      : title.length > 26
        ? "text-[clamp(2.125rem,5.6vw,5.25rem)]"
        : "text-[clamp(2.375rem,7.4vw,7rem)]";

  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(ellipse_70%_100%_at_82%_0%,color-mix(in_srgb,var(--color-accent)_11%,transparent),transparent_70%)]"
      />
      <div className="container-x pb-12 pt-32 md:pb-20 md:pt-44">
        {eyebrow && (
          <Reveal y={12}>
            <p className="eyebrow mb-5 text-accent">{eyebrow}</p>
          </Reveal>
        )}
        <SplitReveal as="h1" className={`display ${size}`} delay={0.1} masked={false}>
          {title}
        </SplitReveal>
        {lead && (
          <Reveal y={16} delay={0.35}>
            <p className="mt-6 max-w-2xl text-lg text-fg-muted md:text-xl">{lead}</p>
          </Reveal>
        )}
        <div
          aria-hidden="true"
          className="mt-10 h-px origin-left bg-line-strong transition-[scale] delay-300 duration-[1400ms] ease-out motion-reduce:transition-none md:mt-14 starting:scale-x-0"
        />
      </div>
    </section>
  );
}
