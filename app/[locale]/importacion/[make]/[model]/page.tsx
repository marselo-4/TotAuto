import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { ModelList } from "@/components/importacion/model-list";
import { JsonLd } from "@/components/seo/json-ld";
import { LeadForm } from "@/components/vehicle/lead-form";
import { breadcrumbJsonLd, localizedUrl, pageMetadata, sellerRef } from "@/lib/seo";
import { ViewItem } from "@/components/analytics/view-item";
import { site, whatsappLink } from "@/lib/site";
import { formatKm, formatPrice } from "@/lib/vehicle-format";
import {
  CARTA,
  CARTA_UPDATED,
  CARTA_YEARS,
  cartaFrom,
  cartaKey,
  cartaName,
  cartaPath,
  getCartaModel,
  type CartaVersion,
} from "@/lib/carta";

type Props = { params: Promise<{ locale: string; make: string; model: string }> };

// Solo existen las fichas de la carta: cualquier otra combinación es un 404
export const dynamicParams = false;

export function generateStaticParams() {
  return CARTA.map((m) => ({ make: m.makeSlug, model: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, make, model } = await params;
  const m = getCartaModel(make, model);
  if (!m) return {};
  const t = await getTranslations({ locale, namespace: "pages.models" });
  const values = { name: cartaName(m), price: formatPrice(cartaFrom(m), locale) };
  return pageMetadata({
    locale,
    path: cartaPath(m),
    title: t("metaTitle", values),
    description: t("metaDescription", values),
    // Sin el sufijo «· Tot Auto»: el precio va al final y no debe cortarse en el resultado
    absoluteTitle: true,
  });
}

const FACTS = [0, 1, 2, 3] as const;
const FAQ_ITEMS = [0, 1, 2, 3] as const;
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Ficha de un modelo de la carta: precio cerrado orientativo, versiones, extras y colores habituales
 * en Alemania y qué se revisa antes de comprarlo. Pensada para quien busca «importar <modelo>».
 * El precio es siempre el final; el ahorro frente a España no se promete aquí (ver lib/carta.ts).
 * Mismo aire que /importacion pero contenido (es una ficha SEO): sin cinta ni 3D; titulares fijos,
 * filas numeradas y la lista de otros modelos con el hover de la carta.
 */
export default async function CartaModelPage({ params }: Props) {
  const { locale, make, model } = await params;
  setRequestLocale(locale);
  const m = getCartaModel(make, model);
  if (!m) notFound();

  const [t, imp] = await Promise.all([getTranslations("pages.models"), getTranslations("pages.import")]);
  const name = cartaName(m);
  const key = cartaKey(m);
  const from = cartaFrom(m);
  const path = cartaPath(m);
  const wa = whatsappLink(t("whatsappMessage", { name }));
  const updated = new Intl.DateTimeFormat(locale === "ca" ? "ca-ES" : "es-ES", { month: "long", year: "numeric" }).format(
    new Date(`${CARTA_UPDATED}T12:00:00`),
  );
  const power = ({ cv }: CartaVersion) =>
    cv.min && cv.max ? t("versions.between", { min: cv.min, max: cv.max }) : cv.max ? t("versions.upTo", { max: cv.max }) : t("versions.over", { min: cv.min ?? 0 });
  const others = CARTA.filter((o) => o !== m).sort((a, b) => Number(b.makeSlug === m.makeSlug) - Number(a.makeSlug === m.makeSlug)).slice(0, 6);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("serviceName", { name }),
    serviceType: imp("serviceName"),
    description: t(`items.${key}.intro`),
    url: localizedUrl(locale, path),
    provider: sellerRef,
    areaServed: ["Lleida", "Catalunya", "España"],
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: from,
      offerCount: m.versions.length,
      availability: "https://schema.org/PreOrder",
      seller: sellerRef,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t("serviceName", { name }),
      itemListElement: m.versions.map((v) => ({
        "@type": "Offer",
        name: `${name} ${v.label}`,
        priceCurrency: "EUR",
        price: v.fromEur,
        availability: "https://schema.org/PreOrder",
        seller: sellerRef,
      })),
    },
  };

  const faqValues = { name, price: formatPrice(from, locale) };
  const faqItems = FAQ_ITEMS.map((i) => ({
    q: t(`faq.items.${i}.q`, faqValues),
    a: t(`faq.items.${i}.a`, faqValues),
  }));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [
            { name: imp("metaTitle"), path: "/importacion" },
            { name: t("title", { name }), path },
          ]),
          serviceJsonLd,
          faqJsonLd,
          { "@context": "https://schema.org", "@type": "WebPage", url: localizedUrl(locale, path), name: t("title", { name }), dateModified: CARTA_UPDATED },
        ]}
      />
      <ViewItem value={from} item={{ item_id: `carta_${key}`, item_name: name, item_brand: m.make, item_category: "carta" }} />
      <PageIntro eyebrow={t("eyebrow", { make: m.make })} title={t("title", { name })} lead={t(`items.${key}.intro`)} />

      {/* Precio cerrado + llamadas a la acción */}
      <section className="container-x pb-16 md:pb-24">
        <Reveal y={16} delay={0.45} className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <p className="eyebrow mb-3">{t("price.label")}</p>
            <p className="font-display tnum text-5xl text-accent md:text-6xl">{formatPrice(from, locale)}</p>
          </div>
          <div className="md:col-span-7">
            <p className="max-w-xl text-fg-muted">
              {t("price.note", {
                yearFrom: CARTA_YEARS.from,
                yearTo: CARTA_YEARS.to,
              })}
            </p>
            <p className="mt-3 max-w-xl text-sm text-fg-faint">
              <time dateTime={CARTA_UPDATED}>{t("price.disclaimer", { date: updated })}</time>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#encargo" className="btn btn-primary">
                {t("cta", { name })}
              </a>
              <a href={wa} target="_blank" rel="noopener" className="btn btn-secondary">
                {t("ctaWhatsapp")}
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Versiones */}
      <section className="border-y border-line bg-bg-elev">
        <div className="container-x grid gap-10 py-24 md:grid-cols-12 md:py-32">
          <div className="md:col-span-4">
            <div className="md:sticky md:top-28">
              <Reveal y={12}>
                <p className="eyebrow mb-4 text-accent">{t("versions.eyebrow")}</p>
              </Reveal>
              <SplitReveal as="h2" className="display text-4xl md:text-5xl">
                {t("versions.title")}
              </SplitReveal>
            </div>
          </div>
          <Reveal delay={0.1} className="md:col-span-8">
            <table className="w-full border-collapse text-left">
              <thead className="max-md:sr-only">
                <tr className="border-b border-line-strong">
                  <th scope="col" className="py-4 pr-6 eyebrow">{t("versions.colVersion")}</th>
                  <th scope="col" className="py-4 pr-6 eyebrow">{t("versions.colPower")}</th>
                  <th scope="col" className="py-4 text-right eyebrow">{t("versions.colFrom")}</th>
                </tr>
              </thead>
              <tbody>
                {m.versions.map((v) => (
                  <tr key={v.label} className="group border-b border-line max-md:grid max-md:gap-1 max-md:py-5">
                    <th scope="row" className="font-display text-xl font-normal md:py-5 md:pr-6 md:text-2xl">
                      <span className="inline-block transition-transform duration-500 ease-out lg:group-hover:translate-x-2">{v.label}</span>
                    </th>
                    <td className="text-sm text-fg-muted md:py-5 md:pr-6">{power(v)}</td>
                    <td className="tnum text-accent md:py-5 md:text-right">{t("versions.from", { price: formatPrice(v.fromEur, locale) })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* Extras y colores habituales en Alemania */}
      <section className="container-x grid gap-12 py-24 md:grid-cols-12 md:py-32">
        <div className="md:col-span-4">
          <Reveal className="md:sticky md:top-28">
            <p className="eyebrow mb-4">{t("market.eyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("market.title")}</h2>
            <p className="mt-6 text-sm text-fg-muted">{t("market.text", { n: formatKm(m.sample, locale).replace(/\s*km$/i, ""), name, year: CARTA_YEARS.from })}</p>
          </Reveal>
        </div>
        <div className="md:col-span-8">
          <Reveal as="ul" stagger={0.06} delay={0.1}>
            {m.extras.map(([extra, pct]) => (
              <li key={extra} className="border-b border-line py-4">
                <div className="flex items-baseline justify-between gap-6">
                  <span>{t(`extras.${extra}`)}</span>
                  <span className="tnum text-fg-muted">{pct} %</span>
                </div>
                <div aria-hidden className="mt-3 h-px bg-line">
                  <div className="h-px bg-accent" style={{ width: `${pct}%` }} />
                </div>
              </li>
            ))}
          </Reveal>
          <Reveal delay={0.15} className="mt-10">
            <p className="eyebrow mb-3">{t("market.colorsTitle")}</p>
            <ul className="flex flex-wrap gap-2">
              {m.colors.map((c) => (
                <li key={c} className="tag rounded-sm border border-line-strong px-3 py-2">
                  {t(`colors.${c}`)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Qué se revisa + condiciones de cada encargo */}
      <section className="border-y border-line bg-bg-elev">
        <div className="container-x grid gap-16 py-24 md:grid-cols-12 md:gap-12 md:py-32">
          <Reveal className="md:col-span-7">
            <p className="eyebrow mb-4">{t("check.eyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("check.title", { name })}</h2>
            <p className="mt-6 max-w-2xl text-lg text-fg-muted">{t(`items.${key}.check`)}</p>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
            <p className="eyebrow mb-4">{t("included.eyebrow")}</p>
            <h2 className="display text-3xl md:text-4xl">{t("included.title")}</h2>
            <ul className="mt-8">
              {FACTS.map((i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-t border-line py-4 first:border-line-strong">
                  <span aria-hidden="true" className="tnum font-display text-sm text-accent">{num(i)}</span>
                  <div>
                    <p className="font-display text-xl">{imp(`facts.${i}.value`)}</p>
                    <p className="mt-1 text-sm text-fg-muted">{imp(`facts.${i}.label`)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/importacion" className="group mt-4 inline-flex items-center gap-2 text-sm text-accent underline-offset-4 hover:underline">
              {t("others.all")}
              <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* El encargo */}
      <section id="encargo" className="container-x scroll-mt-24 py-24 md:py-32">
        <Reveal className="grid gap-10 rounded-card border border-line bg-bg-elev p-7 md:grid-cols-2 md:p-12">
          <div>
            <p className="eyebrow mb-3">{t("form.eyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("form.title")}</h2>
            <p className="mt-4 max-w-md text-fg-muted">{t("form.text")}</p>
          </div>
          <div>
            <LeadForm
              type="import"
              submitLabel={imp("form.submit")}
              messagePlaceholder={t("form.messagePlaceholder")}
              extraFields={[
                { name: "model", label: t("form.model"), required: true, full: true, defaultValue: name },
                { name: "year", label: t("form.year") },
                { name: "km", label: t("form.km") },
                { name: "budget", label: t("form.budget"), full: true },
              ]}
            />
            <p className="mt-5 text-center text-xs text-fg-faint">
              <a href={wa} target="_blank" rel="noopener" className="text-accent underline-offset-4 hover:underline">
                WhatsApp · {site.phone}
              </a>
            </p>
          </div>
        </Reveal>
      </section>

      {/* Preguntas frecuentes del modelo (visibles y en FAQPage) */}
      <section className="container-x grid gap-10 pb-24 md:grid-cols-12 md:gap-12 md:pb-32">
        <Reveal className="md:col-span-4">
          <p className="eyebrow mb-4 text-accent">{t("faq.eyebrow")}</p>
          <h2 className="display text-3xl md:text-4xl">{t("faq.title", { name })}</h2>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-8">
          <dl>
            {faqItems.map((f) => (
              <div key={f.q} className="border-t border-line py-6 first:border-line-strong">
                <dt className="font-display text-xl md:text-2xl">{f.q}</dt>
                <dd className="mt-3 max-w-2xl text-fg-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* Otros modelos */}
      <section className="container-x pb-32">
        <Reveal className="mb-8">
          <p className="eyebrow mb-4 text-accent">{t("others.eyebrow")}</p>
          <h2 className="display text-3xl md:text-4xl">{t("others.title")}</h2>
        </Reveal>
        <ModelList
          className="border-t border-line-strong"
          items={others.map((o) => ({
            key: cartaKey(o),
            href: cartaPath(o),
            make: o.make,
            model: o.model,
            price: imp("carta.from", { price: formatPrice(cartaFrom(o), locale) }),
          }))}
        />
      </section>
    </>
  );
}
