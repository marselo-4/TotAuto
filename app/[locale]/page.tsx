import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { dealerJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { listMakes } from "@/lib/vehicles";
import { ShowroomHero, type HeroCopy } from "@/components/hero/showroom-hero";
import { FeaturedStock } from "@/components/home/featured-stock";
import { InaugurationBanner } from "@/components/home/inauguration-banner";
import { ImportSection } from "@/components/home/import-section";
import { StatsStrip } from "@/components/home/stats-strip";
import { ShowroomSection } from "@/components/home/showroom-section";
import { ContactBand } from "@/components/home/contact-band";
import { Marquee } from "@/components/ui/motion-bits";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ locale, path: "/", title: t("defaultTitle"), description: t("defaultDescription"), absoluteTitle: true });
}

// Las etapas del recorrido 3D enlazan con lo que vende el negocio: stock (1) e importación (2).
const CAPTION_LINKS: Record<number, string> = { 1: "/stock", 2: "/importacion" };

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, meta, makes] = await Promise.all([getTranslations("home"), getTranslations("meta"), listMakes()]);

  const copy: HeroCopy = {
    eyebrow: t("eyebrow"),
    title: t("title"),
    lead: t("lead"),
    ctaStock: t("ctaStock"),
    ctaImport: t("ctaImport"),
    ctaVisit: t("ctaVisit"),
    findByMake: t("findByMake"),
    scroll: t("scroll"),
    captions: [0, 1, 2, 3].map((i) => ({
      eyebrow: t(`captions.${i}.eyebrow`),
      title: t(`captions.${i}.title`),
      text: t(`captions.${i}.text`),
      cta: CAPTION_LINKS[i] ? { label: t(`captions.${i}.cta`), href: CAPTION_LINKS[i] } : undefined,
    })),
  };

  return (
    <>
      <JsonLd data={[dealerJsonLd(locale, meta("defaultDescription")), websiteJsonLd(locale)]} />
      <ShowroomHero copy={copy} makes={makes} />
      {/* La única cinta de la home: el gesto de la casa, justo bajo el hero */}
      <Marquee words={t.raw("marquee") as string[]} />
      <InaugurationBanner />
      <FeaturedStock />
      <ImportSection />
      <StatsStrip />
      <ShowroomSection />
      <ContactBand />
    </>
  );
}
