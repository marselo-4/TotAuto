import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { HeroBackdrop } from "@/components/ui/motion-bits";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.showroom" });
  return pageMetadata({ locale, path: "/showroom", title: t("metaTitle"), description: t("metaDescription") });
}

// Filas de datos de la visita: número en acento, etiqueta y dato grande
const ROW = "group border-t border-line py-7 first:border-line-strong last:border-b md:py-9";
const TERM = "eyebrow flex items-baseline";
const NUM = "tnum w-12 shrink-0 font-display text-sm tracking-normal text-accent md:w-20";
const VALUE = "mt-2 pl-12 font-display text-2xl transition-transform duration-500 ease-out md:pl-20 md:text-3xl lg:group-hover:translate-x-3";

const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.address.lat},${site.address.lng}`;

export default async function ShowroomPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.showroom");

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/showroom" }])} />
      <PageIntro eyebrow="Showroom · Tàrrega" title={t("title")} lead={t("lead")} />

      {/* El local. El gesto de la página: la foto principal se aleja dentro de su marco al bajar. */}
      <section className="container-x">
        <Reveal className="relative isolate aspect-[4/3] overflow-hidden rounded-card sm:aspect-[16/10] md:aspect-[21/9]">
          <HeroBackdrop>
            <Image src="/img/local/sala-trasera.jpg" alt={t("imageAlt")} fill priority sizes="100vw" className="object-cover" />
          </HeroBackdrop>
          <span className="absolute left-4 top-4 rounded-sm bg-accent px-2.5 py-1 tag text-accent-ink">
            {t("badge")}
          </span>
        </Reveal>
        <Reveal as="ul" stagger={0.1} className="mt-3 grid gap-3 md:mt-5 md:grid-cols-3 md:gap-5">
          {(["mesa", "entrada", "columnas"] as const).map((photo) => (
            <li key={photo} className="relative aspect-[4/3] overflow-hidden rounded-card">
              <Image src={`/img/local/${photo}.jpg`} alt={t(`gallery.${photo}`)} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </li>
          ))}
        </Reveal>
      </section>

      {/* Visita y cómo llegar */}
      <section className="container-x grid gap-12 py-24 md:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal y={12}>
            <p className="eyebrow mb-4 text-accent">{t("visit.eyebrow")}</p>
          </Reveal>
          <SplitReveal as="h2" className="display text-4xl md:text-6xl">{t("visit.title")}</SplitReveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-fg-muted md:text-lg">{t("visit.text")}</p>
            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
              <Link href="/contacto#cita" className="btn btn-primary">{t("visit.cta")}</Link>
              <a href={mapsUrl} target="_blank" rel="noopener" className="btn btn-secondary">{t("visit.directions")}</a>
            </div>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7">
          <dl>
            <div className={ROW}>
              <dt className={TERM}>
                <span aria-hidden="true" className={NUM}>01</span>
                {t("visit.address")}
              </dt>
              <dd className={VALUE}>
                {site.address.street}
                <span className="block text-fg-muted">{site.address.postalCode} {site.address.city} ({site.address.region})</span>
              </dd>
            </div>
            <div className={ROW}>
              <dt className={TERM}>
                <span aria-hidden="true" className={NUM}>02</span>
                {t("visit.visits")}
              </dt>
              <dd className={VALUE}>{t("visit.visitsText")}</dd>
            </div>
            <div className={ROW}>
              <dt className={TERM}>
                <span aria-hidden="true" className={NUM}>03</span>
                {t("visit.phone")}
              </dt>
              <dd className={`${VALUE} tnum`}><a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-accent">{site.phone}</a></dd>
            </div>
          </dl>
        </Reveal>
      </section>

      {/* A distancia */}
      <section className="border-t border-line bg-bg-elev">
        <div className="container-x py-24 md:py-32">
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-3xl">
              <p className="eyebrow mb-4">{t("meanwhile.eyebrow")}</p>
              <h2 className="display text-4xl md:text-6xl">{t("meanwhile.title")}</h2>
              <p className="mt-6 max-w-xl text-fg-muted md:text-lg">{t("meanwhile.text")}</p>
            </div>
            <div className="grid gap-3 sm:flex sm:flex-wrap">
              <Link href="/stock" className="btn btn-primary">{t("meanwhile.ctaStock")}</Link>
              <Link href="/importacion" className="btn btn-secondary">{t("meanwhile.ctaImport")}</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
