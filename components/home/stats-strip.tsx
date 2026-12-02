import { useTranslations } from "next-intl";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";

/** Cifras de la casa: filas numeradas con filete, como el programa de la inauguración. El único gesto es el contador. */
export function StatsStrip() {
  const t = useTranslations("home.stats");
  const items = [
    { value: 40, suffix: "", label: t("years") },
    { value: 250, suffix: "+", label: t("dealers") },
    { value: 2, suffix: "", label: t("rooms") },
    { value: 24, suffix: " h", label: t("valuation") },
  ];

  return (
    <section className="border-b border-line">
      <Reveal as="ul" stagger={0.1} className="container-x grid grid-cols-2 gap-x-5 gap-y-12 py-16 md:grid-cols-4 md:gap-x-8 md:py-24">
        {items.map((it, i) => (
          <li key={it.label} className="border-t border-line-strong pt-4 md:pt-5">
            <span aria-hidden="true" className="tnum block font-display text-sm text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <CountUp
              value={it.value}
              suffix={it.suffix}
              className="display tnum mt-5 block whitespace-nowrap text-[clamp(2.75rem,6vw,5.5rem)] md:mt-8"
            />
            <p className="mt-3 max-w-[14rem] text-sm text-fg-muted md:text-base">{it.label}</p>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
