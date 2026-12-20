import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { HeroBackdrop } from "@/components/ui/motion-bits";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.inauguration" });
  return pageMetadata({ locale, path: "/inauguracion", title: t("metaTitle"), description: t("metaDescription") });
}

const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.address.lat},${site.address.lng}`;

export default async function InauguracionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.inauguration");

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/inauguracion" }])} />

      <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
        <HeroBackdrop>
          <Image src="/img/stock/showroom-obras.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        </HeroBackdrop>
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/80 to-transparent" />

        <div className="container-x relative w-full pb-12 pt-32 md:pb-16">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
            <div>
              <Reveal y={12}>
                <p className="eyebrow mb-5 text-accent">{t("thanks.eyebrow")}</p>
              </Reveal>
              <SplitReveal as="h1" className="display hyphens-none text-[clamp(2.5rem,9vw,8.5rem)]" delay={0.1} masked={false}>
                {t("thanks.title")}
              </SplitReveal>
              <p className="mt-6 text-sm text-fg-muted">{t("thanks.aftermovie")}</p>
              <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
                <Link href="/stock" className="btn btn-primary">{t("thanks.cta")}</Link>
                <a href={mapsUrl} target="_blank" rel="noopener" className="btn btn-secondary">{t("thanks.ctaPlace")}</a>
              </div>
            </div>

            <div className="border-l-2 border-accent pl-5 lg:pb-1">
              <p className="display text-7xl md:text-8xl">{t("thanks.statValue")}</p>
              <p className="mt-2 text-sm text-fg-muted">{t("thanks.statLabel")}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
