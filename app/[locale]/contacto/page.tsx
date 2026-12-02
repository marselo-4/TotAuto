import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, dealerJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { LeadForm } from "@/components/vehicle/lead-form";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.contact" });
  return pageMetadata({ locale, path: "/contacto", title: t("metaTitle"), description: t("metaDescription") });
}

const ROW = "group grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-6 md:grid-cols-[3.5rem_1fr_auto]";
const NUM = "tnum font-display text-sm text-accent";
const VALUE =
  "mt-1 block font-display text-2xl transition-transform duration-500 ease-out md:text-3xl lg:group-hover:translate-x-3 lg:group-focus-visible:translate-x-3";
const ARROW = "text-accent transition-transform duration-300 group-hover:translate-x-1";

const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.address.lat},${site.address.lng}`;

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, meta] = await Promise.all([getTranslations("pages.contact"), getTranslations("meta")]);

  return (
    <>
      <JsonLd data={[dealerJsonLd(locale, meta("defaultDescription")), breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/contacto" }])]} />
      <PageIntro eyebrow="Tot Auto" title={t("title")} lead={t("lead")} />

      <section className="container-x grid gap-14 pb-24 md:pb-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          {/* Canales como filas numeradas: al pasar el ratón, el dato de la fila se desplaza */}
          <Reveal as="ul" stagger={0.08}>
            <li className="border-t border-line-strong">
              <a href={whatsappLink(t("whatsappMessage"))} target="_blank" rel="noopener" className={ROW}>
                <span aria-hidden="true" className={NUM}>01</span>
                <span className="min-w-0">
                  <span className="eyebrow block">WhatsApp</span>
                  <span className={VALUE}>{t("whatsapp")}</span>
                </span>
                <span aria-hidden="true" className={ARROW}>→</span>
              </a>
            </li>
            <li className="border-t border-line">
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className={ROW}>
                <span aria-hidden="true" className={NUM}>02</span>
                <span className="min-w-0">
                  <span className="eyebrow block">{t("phone")}</span>
                  <span className={`${VALUE} tnum`}>{site.phone}</span>
                </span>
                <span aria-hidden="true" className={ARROW}>→</span>
              </a>
            </li>
            <li className="border-t border-line">
              <a href={`mailto:${site.email}`} className={ROW}>
                <span aria-hidden="true" className={NUM}>03</span>
                <span className="min-w-0">
                  <span className="eyebrow block">Email</span>
                  <span className={`${VALUE} break-words`}>{site.email}</span>
                </span>
                <span aria-hidden="true" className={ARROW}>→</span>
              </a>
            </li>
            <li className="border-y border-line">
              <div className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-6 md:grid-cols-[3.5rem_1fr]">
                <span aria-hidden="true" className={NUM}>04</span>
                <div>
                  <p className="eyebrow">{t("visits")}</p>
                  <p className="mt-2 max-w-sm text-fg-muted">{t("visitsText")}</p>
                </div>
              </div>
            </li>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <div id="cita" className="scroll-mt-28 rounded-card border border-line bg-bg-elev p-7 md:p-10">
          <p className="eyebrow mb-3 text-accent">{t("form.eyebrow")}</p>
          <h2 className="display text-3xl md:text-4xl">{t("form.title")}</h2>
          <p className="mt-3 max-w-md text-sm text-fg-muted">{t("form.text")}</p>
          <div className="mt-6">
            <LeadForm
              type="contact"
              messagePlaceholder={t("form.messagePlaceholder")}
              submitLabel={t("form.send")}
              okTitle={t("form.okTitle")}
              okText={t("form.okText")}
              extraFields={[
                { name: "reason", label: t("form.reason"), options: [0, 1, 2, 3].map((i) => t(`form.reasons.${i}`)), full: true },
                { name: "day", label: t("form.day"), type: "date" },
                { name: "slot", label: t("form.slot"), options: [0, 1, 2].map((i) => t(`form.slots.${i}`)) },
              ]}
            />
          </div>
          </div>
        </Reveal>
      </section>

      {/* Dónde: la dirección en grande, como en la inauguración */}
      <section className="border-t border-line">
        <div className="container-x py-24 md:py-32">
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="eyebrow mb-4 text-accent">{t("address")}</p>
              <p className="display text-4xl md:text-6xl">
                {site.address.street}
                <span className="block text-fg-muted">{site.address.postalCode} {site.address.city} ({site.address.region})</span>
              </p>
            </div>
            <div className="grid gap-3 sm:flex sm:flex-wrap">
              <a href={mapsUrl} target="_blank" rel="noopener" className="btn btn-primary">{t("directions")}</a>
              <a href="#cita" className="btn btn-secondary">{t("form.send")}</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
