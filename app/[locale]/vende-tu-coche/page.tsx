import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { LeadForm } from "@/components/vehicle/lead-form";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.sell" });
  return pageMetadata({ locale, path: "/vende-tu-coche", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function SellPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.sell");
  const steps = [0, 1, 2] as const;
  const reasons = [0, 1, 2, 3] as const;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/vende-tu-coche" }])} />
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      <section className="container-x grid gap-16 pb-24 md:pb-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <div className="mb-10">
            <Reveal y={12}>
              <p className="eyebrow mb-4">{t("how.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-4xl md:text-5xl">{t("how.title")}</SplitReveal>
          </div>
          {/* Pasos como filas numeradas: al pasar el ratón, el titular de la fila se desplaza */}
          <Reveal as="ol" stagger={0.12}>
            {steps.map((i) => (
              <li key={i} className="group grid grid-cols-[3rem_1fr] gap-x-4 border-t border-line py-7 first:border-line-strong md:grid-cols-[5rem_1fr] md:py-9">
                <span className="tnum font-display text-sm text-accent">0{i + 1}</span>
                <div>
                  <p className="font-display text-2xl transition-transform duration-500 ease-out md:text-3xl lg:group-hover:translate-x-3">
                    {t(`how.steps.${i}.title`)}
                  </p>
                  <p className="mt-3 max-w-xl text-fg-muted">{t(`how.steps.${i}.text`)}</p>
                </div>
              </li>
            ))}
          </Reveal>

          <div className="mt-20 md:mt-28">
            <Reveal y={12}>
              <p className="eyebrow mb-4">{t("why.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-4xl md:text-5xl">{t("why.title")}</SplitReveal>
          </div>
          <Reveal as="ul" stagger={0.08} className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {reasons.map((i) => (
              <li key={i} className="border-t border-line py-6 sm:[&:nth-child(-n+2)]:border-line-strong max-sm:first:border-line-strong">
                <p className="font-display text-xl">{t(`why.items.${i}.title`)}</p>
                <p className="mt-2 text-sm text-fg-muted">{t(`why.items.${i}.text`)}</p>
              </li>
            ))}
          </Reveal>

          <Reveal className="mt-12 border-l-2 border-accent pl-5">
            <p className="eyebrow">{t("wanted.lead")}</p>
            <p className="mt-2 max-w-xl font-display text-xl leading-snug md:text-2xl">{t("wanted.list")}</p>
          </Reveal>
        </div>

        <aside className="lg:col-span-5">
          <Reveal delay={0.1} className="rounded-card border border-line bg-bg-elev p-7 md:p-9 lg:sticky lg:top-24">
            <p className="eyebrow mb-3 text-accent">{t("form.eyebrow")}</p>
            <h2 className="display text-3xl md:text-4xl">{t("form.title")}</h2>
            <p className="mt-3 text-sm text-fg-muted">{t("form.text")}</p>
            <div className="mt-6">
              <LeadForm
                type="sell"
                submitLabel={t("form.submit")}
                compact
                messagePlaceholder={t("form.messagePlaceholder")}
                extraFields={[
                  { name: "car", label: t("form.car"), required: true, full: true },
                  { name: "year", label: t("form.year"), type: "number" },
                  { name: "km", label: t("form.km"), type: "number" },
                ]}
              />
            </div>
            <p className="mt-5 text-center text-xs text-fg-faint">
              {t("form.or")}{" "}
              <a href={whatsappLink(t("form.whatsappMessage"))} target="_blank" rel="noopener" className="text-accent underline-offset-4 hover:underline">
                WhatsApp · {site.phone}
              </a>
            </p>
          </Reveal>
        </aside>
      </section>
    </>
  );
}
