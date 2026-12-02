import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/reveal";

export type ModelListItem = {
  key: string;
  href: string;
  make: string;
  model: string;
  /** Texto ya formateado: «desde 27.500 €». Siempre el precio cerrado final. */
  price: string;
};

/**
 * Lista de modelos de la carta al estilo del lineup: filas numeradas con filete, marca en eyebrow,
 * modelo en titular y precio «desde» alineado. Con ratón, la fila activa desplaza el titular y las
 * demás se atenúan (solo CSS: no necesita JavaScript y sigue siendo componente de servidor).
 * La atenuación va en el enlace, no en el <li>: el <li> lo anima <Reveal stagger>.
 */
export function ModelList({ items, className = "" }: { items: ModelListItem[]; className?: string }) {
  return (
    <Reveal as="ol" stagger={0.03} className={`group/list grid gap-x-16 lg:grid-cols-2 ${className}`}>
      {items.map((m, i) => (
        <li key={m.key} className="border-b border-line">
          <Link
            href={m.href}
            className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-3 py-5 transition-opacity duration-300 md:grid-cols-[3rem_1fr_auto] md:gap-x-4 md:py-6 lg:group-hover/list:opacity-40 lg:hover:!opacity-100 lg:focus-visible:!opacity-100"
          >
            <span aria-hidden="true" className="tnum font-display text-sm text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0">
              <span className="eyebrow block">{m.make}</span>
              <span className="display mt-1 block hyphens-none text-2xl transition-transform duration-500 ease-out md:text-3xl lg:group-hover:translate-x-2 lg:group-focus-visible:translate-x-2">
                {m.model}
              </span>
            </span>
            <span className="flex items-baseline gap-3 whitespace-nowrap text-sm text-fg-muted">
              <span className="tnum transition-colors duration-300 group-hover:text-fg">{m.price}</span>
              <span aria-hidden="true" className="inline-block text-accent transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
