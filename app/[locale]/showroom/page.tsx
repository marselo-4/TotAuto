import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.showroom" });
  return pageMetadata({ locale, path: "/showroom", title: t("metaTitle"), description: t("metaDescription") });
}

const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.address.lat},${site.address.lng}`;

export default async function ShowroomPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.showroom");

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/showroom" }])} />
      <PageIntro eyebrow="Showroom · Tàrrega" title={t("title")} lead={t("lead")} />

      {/* Obra: acabando los últimos detalles (sin renders del local hasta que abra) */}
      <section className="container-x pb-24">
        <Reveal className="relative aspect-[4/3] overflow-hidden rounded-card sm:aspect-[16/10] md:aspect-[21/9]">
          <Image src="/img/stock/showroom-obras.jpg" alt={t("imageAlt")} fill priority sizes="100vw" className="object-cover" />
          <span className="absolute left-4 top-4 rounded-sm bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-ink">
            {t("badge")}
          </span>
        </Reveal>
      </section>

      {/* Visita y cómo llegar */}
      <section className="container-x grid gap-12 py-24 md:grid-cols-2 md:py-32">
        <Reveal>
          <p className="eyebrow mb-4">{t("visit.eyebrow")}</p>
          <h2 className="display text-4xl md:text-5xl">{t("visit.title")}</h2>
          <p className="mt-6 max-w-md text-fg-muted">{t("visit.text")}</p>
          <dl className="mt-8 grid gap-4">
            <div className="border-t border-line pt-4">
              <dt className="eyebrow">{t("visit.address")}</dt>
              <dd className="mt-1">{site.address.street} · {site.address.postalCode} {site.address.city} ({site.address.region})</dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="eyebrow">{t("visit.visits")}</dt>
              <dd className="mt-1">{t("visit.visitsText")}</dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="eyebrow">{t("visit.phone")}</dt>
              <dd className="mt-1"><a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-accent">{site.phone}</a></dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contacto#cita" className="rounded-sm bg-accent px-6 py-3.5 btn-label text-accent-ink hover:opacity-90">{t("visit.cta")}</Link>
            <a href={mapsUrl} target="_blank" rel="noopener" className="rounded-sm border border-line-strong px-6 py-3.5 btn-label hover:border-fg">{t("visit.directions")}</a>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col justify-center rounded-card border border-line bg-bg-elev p-7 md:p-10">
          <p className="eyebrow mb-4">{t("meanwhile.eyebrow")}</p>
          <h2 className="display text-3xl md:text-4xl">{t("meanwhile.title")}</h2>
          <p className="mt-5 text-fg-muted">{t("meanwhile.text")}</p>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
            <Link href="/stock" className="rounded-sm bg-accent px-6 py-3.5 text-center btn-label text-accent-ink hover:opacity-90">{t("meanwhile.ctaStock")}</Link>
            <Link href="/importacion" className="rounded-sm border border-line-strong px-6 py-3.5 text-center btn-label hover:border-fg">{t("meanwhile.ctaImport")}</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
