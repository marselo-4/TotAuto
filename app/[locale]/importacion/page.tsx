import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, localizedUrl, pageMetadata, sellerRef } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { site, whatsappLink } from "@/lib/site";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { Marquee } from "@/components/ui/motion-bits";
import { PerspectiveReveal } from "@/components/ui/perspective-reveal";
import { Tilt } from "@/components/ui/tilt";
import { ModelList } from "@/components/importacion/model-list";
import { LeadForm } from "@/components/vehicle/lead-form";
import { formatPrice } from "@/lib/vehicle-format";
import { CARTA, CARTA_UPDATED, CARTA_YEARS, cartaFrom, cartaKey, cartaName, cartaPath } from "@/lib/carta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.import" });
  return pageMetadata({ locale, path: "/importacion", title: t("metaTitle"), description: t("metaDescription") });
}

const FACTS = [0, 1, 2, 3] as const;
const MENU = [0, 1, 2, 3, 4, 5] as const;
const WHY = [0, 1, 2, 3, 4, 5] as const;
const STEPS = [0, 1, 2, 3] as const;
const TERMS = [0, 1, 2] as const;
const TIMING = [0, 1, 2] as const;
const COMPARE = [0, 1, 2, 3, 4, 5] as const;
const FAQS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * «Coches a la carta»: importación a medida a precio cerrado.
 * Orden pensado para vender: oferta y condiciones arriba (precio cerrado, 20 % de entrada),
 * luego qué elige el cliente, por qué fiarse, cómo funciona, comparación con importar por libre,
 * objeciones (FAQ) y el encargo.
 * Movimiento con mesura: cinta tras las condiciones, foto en perspectiva, lista de modelos con hover,
 * «por qué» con titular fijo y tarjeta de eléctricos con inclinación. Tabla, FAQ y formulario, sobrios.
 */
export default async function ImportPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.import");

  // Datos vivos para las preguntas de precio y ubicación: salen de la carta y de los datos del negocio
  const byPrice = [...CARTA].sort((a, b) => cartaFrom(a) - cartaFrom(b));
  const cheapest = byPrice[0];
  const dearest = byPrice[byPrice.length - 1];
  const faqValues = {
    min: formatPrice(cartaFrom(cheapest), locale),
    minName: cartaName(cheapest),
    max: formatPrice(cartaFrom(dearest), locale),
    maxName: cartaName(dearest),
    yearFrom: CARTA_YEARS.from,
    yearTo: CARTA_YEARS.to,
    address: `${site.address.street}, ${site.address.postalCode} ${site.address.city} (${site.address.region})`,
  };
  const faqs = FAQS.map((i) => ({ q: t(`faq.items.${i}.q`), a: t(`faq.items.${i}.a`, faqValues) }));
  const updated = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(`${CARTA_UPDATED}T12:00:00`));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("serviceName"),
    serviceType: t("serviceName"),
    description: t("metaDescription"),
    url: localizedUrl(locale, "/importacion"),
    provider: sellerRef,
    areaServed: ["Lleida", "Catalunya", "España"],
  };

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/importacion" }]), serviceJsonLd, faqJsonLd]} />
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      {/* Llamadas a la acción + las cuatro condiciones que definen la oferta */}
      <section className="container-x pb-16 md:pb-24">
        <Reveal y={16} delay={0.45} className="flex flex-wrap gap-3">
          <a href="#encargo" className="btn btn-primary">
            {t("cta")}
          </a>
          <a
            href={whatsappLink(t("whatsappMessage"))}
            target="_blank"
            rel="noopener"
            className="btn btn-secondary"
          >
            {t("ctaWhatsapp")}
          </a>
        </Reveal>
        <Reveal as="ul" stagger={0.08} delay={0.55} className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 md:mt-20 md:grid-cols-4">
          {FACTS.map((i) => (
            <li key={i}>
              <p className="font-display text-xl text-accent md:text-2xl">{t(`facts.${i}.value`)}</p>
              <p className="mt-1.5 text-sm text-fg-muted">{t(`facts.${i}.label`)}</p>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Cinta de la casa: la única de la página */}
      <Marquee size="sm" words={t.raw("marquee") as string[]} />

      {/* La carta: lo que elige el cliente */}
      <section className="border-b border-line bg-bg-elev">
        <div className="container-x grid gap-12 py-24 md:grid-cols-12 md:items-center md:gap-16 md:py-32">
          <PerspectiveReveal className="md:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card">
              <Image src="/img/stock/importacion.jpg" alt={t("imageAlt")} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </PerspectiveReveal>
          <div className="md:col-span-6">
            <Reveal y={12}>
              <p className="eyebrow mb-4 text-accent">{t("menu.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-4xl md:text-5xl">
              {t("menu.title")}
            </SplitReveal>
            <Reveal y={16} delay={0.15}>
              <p className="mt-6 max-w-lg text-fg-muted">{t("menu.text")}</p>
            </Reveal>
            <Reveal as="ul" stagger={0.06} delay={0.1} className="mt-10">
              {MENU.map((i) => (
                <li key={i} className="flex items-baseline gap-3 border-b border-line py-3.5">
                  <span className="font-display text-lg">{t(`menu.items.${i}.label`)}</span>
                  <span aria-hidden className="min-w-6 flex-1 translate-y-[-0.25em] border-b border-dotted border-line-strong" />
                  <span className="text-right text-sm text-fg-muted">{t(`menu.items.${i}.hint`)}</span>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Los modelos más pedidos: índice de las fichas por modelo */}
      <section className="container-x pt-24 md:pt-32">
        <div className="mb-10 max-w-3xl md:mb-14">
          <Reveal y={12}>
            <p className="eyebrow mb-4 text-accent">{t("carta.eyebrow")}</p>
          </Reveal>
          <SplitReveal as="h2" className="display text-4xl md:text-6xl lg:text-7xl">
            {t("carta.title")}
          </SplitReveal>
          <Reveal y={16} delay={0.15}>
            <p className="mt-6 max-w-2xl text-fg-muted">{t("carta.text")}</p>
          </Reveal>
        </div>
        <ModelList
          className="border-t border-line-strong"
          items={CARTA.map((m) => ({
            key: cartaKey(m),
            href: cartaPath(m),
            make: m.make,
            model: m.model,
            price: t("carta.from", { price: formatPrice(cartaFrom(m), locale) }),
          }))}
        />
      </section>

      {/* Por qué a la carta: los seis puntos fuertes */}
      <section className="container-x py-24 md:py-32">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Titular fijo en escritorio mientras pasan las seis filas */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal y={12}>
                <p className="eyebrow mb-4">{t("why.eyebrow")}</p>
              </Reveal>
              <SplitReveal as="h2" className="display text-4xl md:text-5xl">
                {t("why.title")}
              </SplitReveal>
            </div>
          </div>
          <Reveal as="ul" stagger={0.08} className="lg:col-span-7">
            {WHY.map((i) => (
              <li key={i} className="group grid grid-cols-[3rem_1fr] gap-x-4 border-t border-line py-7 first:border-line-strong md:grid-cols-[5rem_1fr] md:py-9">
                <span aria-hidden="true" className="tnum font-display text-sm text-accent">{num(i)}</span>
                <div>
                  <p className="font-display text-2xl transition-transform duration-500 ease-out md:text-3xl lg:group-hover:translate-x-2">
                    {t(`why.items.${i}.title`)}
                  </p>
                  <p className="mt-3 max-w-xl text-fg-muted">{t(`why.items.${i}.text`)}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="border-y border-line bg-bg-elev">
        <div className="container-x py-24 md:py-32">
          <Reveal className="mb-12">
            <p className="eyebrow mb-4">{t("how.eyebrow")}</p>
            <h2 className="display text-4xl md:text-6xl">{t("how.title")}</h2>
          </Reveal>
          {/* Cifras grandes en contorno: en móvil, número a la izquierda; en escritorio, cuatro columnas */}
          <Reveal as="ol" stagger={0.1} className="grid lg:grid-cols-4 lg:gap-8">
            {STEPS.map((i) => (
              <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t border-line py-7 first:border-line-strong lg:block lg:border-line-strong lg:py-0 lg:pt-6">
                <span aria-hidden="true" className="display tnum text-5xl text-transparent [-webkit-text-stroke:1px_var(--color-accent)] lg:block lg:text-7xl">
                  {num(i)}
                </span>
                <div>
                  <p className="font-display text-xl lg:mt-6">{t(`how.steps.${i}.title`)}</p>
                  <p className="mt-2 text-sm text-fg-muted">{t(`how.steps.${i}.text`)}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Condiciones + plazos */}
      <section className="container-x grid gap-16 py-24 md:grid-cols-12 md:gap-12 md:py-32">
        <div className="md:col-span-7">
          <Reveal>
            <p className="eyebrow mb-4">{t("terms.eyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("terms.title")}</h2>
          </Reveal>
          <Reveal as="ul" stagger={0.08} delay={0.1} className="mt-8">
            {TERMS.map((i) => (
              <li key={i} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
                <p className="font-display text-xl text-accent">{t(`terms.items.${i}.title`)}</p>
                <p className="text-fg-muted">{t(`terms.items.${i}.text`)}</p>
              </li>
            ))}
          </Reveal>
        </div>
        <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
          <p className="eyebrow mb-4">{t("timing.eyebrow")}</p>
          <h2 className="display text-3xl md:text-4xl">{t("timing.title")}</h2>
          <p className="mt-6 text-fg-muted">{t("timing.text")}</p>
          <dl className="mt-8 grid grid-cols-3 gap-4">
            {TIMING.map((i) => (
              <div key={i} className="border-t border-line pt-4">
                <dt className="font-display tnum text-3xl">{t(`timing.items.${i}.value`)}</dt>
                <dd className="mt-1 text-sm text-fg-muted">{t(`timing.items.${i}.label`)}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* A la carta frente a importar por tu cuenta */}
      <section className="border-y border-line bg-bg-elev">
        <div className="container-x py-24 md:py-32">
          <Reveal className="mb-10 md:mb-14">
            <p className="eyebrow mb-4">{t("compare.eyebrow")}</p>
            <h2 className="display text-4xl md:text-6xl">{t("compare.title")}</h2>
          </Reveal>
          <Reveal>
            <table className="w-full border-collapse text-left">
              <thead className="max-md:sr-only">
                <tr className="border-b border-line-strong">
                  <td className="w-1/5 py-4" />
                  <th scope="col" className="w-2/5 py-4 pr-6 eyebrow text-accent">{t("compare.ours")}</th>
                  <th scope="col" className="w-2/5 py-4 eyebrow">{t("compare.theirs")}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((i) => (
                  <tr key={i} className="border-b border-line max-md:grid max-md:gap-2 max-md:py-5">
                    <th scope="row" className="eyebrow md:py-5 md:pr-6 md:align-top">{t(`compare.rows.${i}.topic`)}</th>
                    <td className="md:py-5 md:pr-6 md:align-top">
                      {/* En móvil la cabecera de columnas solo existe para lectores: etiqueta visible aquí */}
                      <span aria-hidden="true" className="mb-1 block tag text-accent md:hidden">{t("compare.ours")}</span>
                      <span className="flex gap-3">
                        <span aria-hidden className="text-accent">✓</span>
                        <span>{t(`compare.rows.${i}.ours`)}</span>
                      </span>
                    </td>
                    <td className="text-fg-muted md:py-5 md:align-top">
                      <span aria-hidden="true" className="mb-1 block tag text-fg-faint md:hidden">{t("compare.theirs")}</span>
                      <span className="flex gap-3">
                        <span aria-hidden className="text-fg-faint">✕</span>
                        <span>{t(`compare.rows.${i}.theirs`)}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* Oportunidad: eléctricos e híbridos enchufables tributan al 0 % en el impuesto de matriculación */}
      <section className="container-x pt-24 md:pt-32">
        {/* Reveal (GSAP) fuera y Tilt (motion) dentro: nunca el mismo nodo */}
        <Reveal>
          <Tilt max={3} className="grid gap-8 overflow-hidden rounded-card border border-accent/40 bg-accent/5 p-7 md:grid-cols-12 md:items-center md:gap-12 md:p-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-accent/10 to-transparent animate-sheen motion-reduce:hidden"
            />
            <div className="relative md:col-span-6">
              <p className="eyebrow mb-4 text-accent">{t("ev.eyebrow")}</p>
              <h2 className="display text-3xl md:text-5xl">{t("ev.title")}</h2>
            </div>
            <div className="relative md:col-span-6">
              <p className="text-fg-muted">{t("ev.text")}</p>
              <a href="#encargo" className="mt-6 btn btn-primary">
                {t("ev.cta")}
              </a>
            </div>
          </Tilt>
        </Reveal>
      </section>

      {/* FAQ */}
      <section>
        <div className="container-x grid gap-10 py-24 md:grid-cols-12 md:py-32">
          <Reveal className="md:col-span-4">
            <p className="eyebrow mb-4">{t("faq.eyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("faq.title")}</h2>
          </Reveal>
          <Reveal as="div" stagger={0.08} className="md:col-span-8">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-fg-faint transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-fg-muted">{f.a}</p>
              </details>
            ))}
            <p className="mt-6 text-sm text-fg-faint">
              <time dateTime={CARTA_UPDATED}>{t("faq.updated", { date: updated })}</time>
            </p>
          </Reveal>
        </div>
      </section>

      {/* El encargo */}
      <section id="encargo" className="container-x scroll-mt-24 pb-32">
        <Reveal className="grid gap-10 rounded-card border border-line bg-bg-elev p-7 md:grid-cols-2 md:p-12">
          <div>
            <p className="eyebrow mb-3">{t("form.eyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("form.title")}</h2>
            <p className="mt-4 max-w-md text-fg-muted">{t("form.text")}</p>
            <ul className="mt-8 grid max-w-md gap-3 text-sm">
              {FACTS.slice(0, 3).map((i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden className="text-accent">✓</span>
                  <span>{t(`facts.${i}.value`)} <span className="text-fg-muted">· {t(`facts.${i}.label`)}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <LeadForm
              type="import"
              submitLabel={t("form.submit")}
              messagePlaceholder={t("form.messagePlaceholder")}
              extraFields={[
                { name: "model", label: t("form.model"), required: true, full: true },
                { name: "year", label: t("form.year") },
                { name: "km", label: t("form.km") },
                { name: "budget", label: t("form.budget"), full: true },
              ]}
            />
            <p className="mt-5 text-center text-xs text-fg-faint">
              {t("form.or")}{" "}
              <a href={whatsappLink(t("whatsappMessage"))} target="_blank" rel="noopener" className="text-accent underline-offset-4 hover:underline">
                WhatsApp · {site.phone}
              </a>
            </p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
