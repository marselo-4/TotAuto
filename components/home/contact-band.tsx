import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { site, whatsappLink } from "@/lib/site";

// Fila de contacto al estilo del lineup: número, etiqueta, dato grande que se desplaza y filete que se dibuja.
const ROW =
  "group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-6 md:grid-cols-[4rem_1fr_auto] md:py-7";
const VALUE =
  "mt-1 block break-words font-display text-xl transition-transform duration-500 ease-out sm:text-2xl md:text-3xl lg:group-hover:translate-x-3 lg:group-focus-visible:translate-x-3";

function RowBody({ index, label, value }: { index: number; label: string; value: string }) {
  return (
    <>
      <span aria-hidden="true" className="tnum font-display text-sm text-accent">
        {String(index).padStart(2, "0")}
      </span>
      <span className="min-w-0">
        <span className="eyebrow block">{label}</span>
        <span className={VALUE}>{value}</span>
      </span>
      <span aria-hidden="true" className="inline-block text-accent transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1">
        →
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
    </>
  );
}

export function ContactBand() {
  const t = useTranslations("home.contact");

  return (
    <section className="relative overflow-hidden border-t border-line">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_80%_at_80%_50%,rgba(201,169,110,0.14),transparent_70%)]" />
      <div className="container-x relative grid gap-x-16 gap-y-12 py-24 md:py-36 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <Reveal y={12}>
            <p className="eyebrow mb-4 text-accent">{t("eyebrow")}</p>
          </Reveal>
          <SplitReveal as="h2" className="display hyphens-none text-5xl md:text-6xl xl:text-7xl">{t("title")}</SplitReveal>
          <p className="mt-6 max-w-md text-lg text-fg-muted">{t("lead")}</p>
          <Link href="/contacto#cita" className="btn btn-primary mt-8">
            {t("cta")}
          </Link>
        </div>
        <Reveal as="ul" stagger={0.1} className="border-t border-line-strong lg:col-span-6">
          <li className="border-b border-line">
            <a href={whatsappLink(t("whatsappMessage"))} target="_blank" rel="noopener" className={ROW}>
              <RowBody index={1} label="WhatsApp" value={t("whatsapp")} />
            </a>
          </li>
          <li className="border-b border-line">
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className={ROW}>
              <RowBody index={2} label={t("phone")} value={site.phone} />
            </a>
          </li>
          <li className="border-b border-line">
            <a href={`mailto:${site.email}`} className={ROW}>
              <RowBody index={3} label="Email" value={site.email} />
            </a>
          </li>
        </Reveal>
      </div>
    </section>
  );
}
