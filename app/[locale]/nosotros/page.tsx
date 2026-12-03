import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, DEALER_ID, localizedUrl, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { CountUp } from "@/components/ui/count-up";
import { SplitReveal } from "@/components/ui/split-reveal";
import { PerspectiveReveal } from "@/components/ui/perspective-reveal";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { listSoldVehicles } from "@/lib/vehicles";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.about" });
  return pageMetadata({ locale, path: "/nosotros", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, meta, sold] = await Promise.all([getTranslations("pages.about"), getTranslations("meta"), listSoldVehicles()]);
  const milestones = [0, 1, 2, 3] as const;
  const values = [0, 1, 2] as const;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/nosotros" }]),
          { "@context": "https://schema.org", "@type": "AboutPage", url: localizedUrl(locale, "/nosotros"), mainEntity: { "@id": DEALER_ID } },
        ]}
      />
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      {/* Historia */}
      <section className="container-x grid gap-12 pb-20 md:grid-cols-12 md:pb-28 lg:gap-16">
        <Reveal className="md:col-span-7">
          {/* Qué es Tot Auto hoy, en una frase que se pueda citar tal cual */}
          <p className="text-lg leading-relaxed md:text-xl">{meta("entityDescription")}</p>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted md:text-xl">{t("story.p1")}</p>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted md:text-xl">{t("story.p2")}</p>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted md:text-xl">{t("story.p3")}</p>
        </Reveal>
        {/* El gesto de la página: la foto llega tumbada y se endereza con el scroll */}
        <PerspectiveReveal className="md:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-card md:aspect-[4/5]">
            <Image src="/img/stock/nosotros.jpg" alt={t("imageAlt")} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover object-[50%_35%]" />
          </div>
        </PerspectiveReveal>
      </section>

      {/* Cifras */}
      <section className="container-x pb-24 md:pb-32">
        <Reveal as="ul" stagger={0.1} className="grid grid-cols-2 gap-x-6 border-t border-line-strong md:grid-cols-3 md:gap-x-10">
          <li className="pt-5">
            <CountUp value={40} className="display tnum text-[clamp(2.75rem,7.5vw,6.5rem)]" />
            <p className="eyebrow mt-2">{t("stats.years")}</p>
          </li>
          <li className="pt-5">
            <CountUp value={250} suffix="+" className="display tnum text-[clamp(2.75rem,7.5vw,6.5rem)]" />
            <p className="eyebrow mt-2">{t("stats.dealers")}</p>
          </li>
          <li className="col-span-2 mt-8 border-t border-line pt-5 md:col-span-1 md:mt-0 md:border-t-0">
            <CountUp value={3400} suffix="+" className="display tnum text-[clamp(2.75rem,7.5vw,6.5rem)]" />
            <p className="eyebrow mt-2">{t("stats.clients")}</p>
          </li>
        </Reveal>
      </section>

      {/* Hitos */}
      <section className="border-y border-line bg-bg-elev">
        <div className="container-x grid gap-12 py-24 md:py-32 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal y={12}>
              <p className="eyebrow mb-4 text-accent">{t("timeline.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-4xl md:text-6xl lg:sticky lg:top-28">
              {t("timeline.title")}
            </SplitReveal>
          </div>
          <Reveal as="ol" stagger={0.1} className="lg:col-span-7">
            {milestones.map((i) => (
              <li
                key={i}
                className="group grid grid-cols-[3rem_1fr] gap-x-4 border-t border-line py-7 first:border-line-strong md:grid-cols-[4rem_13rem_1fr] md:items-baseline md:py-9"
              >
                <span aria-hidden="true" className="tnum font-display text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                <p className="display tnum hyphens-none text-5xl transition-transform duration-500 ease-out lg:group-hover:translate-x-3">
                  {t(`timeline.items.${i}.year`)}
                </p>
                <div className="col-start-2 mt-4 md:col-start-3 md:mt-0">
                  <p className="font-display text-xl md:text-2xl">{t(`timeline.items.${i}.title`)}</p>
                  <p className="mt-2 max-w-md text-fg-muted">{t(`timeline.items.${i}.text`)}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Cómo trabajamos */}
      <section className="container-x py-24 md:py-32">
        <div className="mb-12 max-w-3xl md:mb-16">
          <Reveal y={12}>
            <p className="eyebrow mb-4">{t("values.eyebrow")}</p>
          </Reveal>
          <SplitReveal as="h2" className="display text-4xl md:text-6xl">{t("values.title")}</SplitReveal>
        </div>
        <Reveal as="ul" stagger={0.1} className="grid gap-x-10 md:grid-cols-3">
          {values.map((i) => (
            <li key={i} className="border-t border-line py-7 first:border-line-strong md:border-line-strong md:pb-0">
              <span className="tnum font-display text-sm text-accent">0{i + 1}</span>
              <p className="mt-4 font-display text-2xl md:text-3xl">{t(`values.items.${i}.title`)}</p>
              <p className="mt-3 max-w-sm text-fg-muted">{t(`values.items.${i}.text`)}</p>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Vendidos */}
      {sold.length > 0 && (
        <section className="border-t border-line">
          <div className="container-x py-24 md:py-32">
            <Reveal className="mb-10">
              <p className="eyebrow mb-4">{t("sold.eyebrow")}</p>
              <h2 className="display text-4xl md:text-5xl">{t("sold.title")}</h2>
            </Reveal>
            <Reveal as="ul" stagger={0.08} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sold.map((v) => (
                <li key={v.id}><VehicleCard vehicle={v} /></li>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* Cierre */}
      <section className="container-x border-t border-line-strong py-24 md:py-32">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <p className="display max-w-4xl text-4xl md:text-6xl">{t("cta.title")}</p>
          <div className="grid gap-3 sm:flex sm:flex-wrap">
            <Link href="/stock" className="whitespace-nowrap btn btn-primary">{t("cta.stock")}</Link>
            <Link href="/contacto" className="whitespace-nowrap btn btn-secondary">{t("cta.contact")}</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
