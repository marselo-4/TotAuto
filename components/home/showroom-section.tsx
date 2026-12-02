import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PerspectiveReveal } from "@/components/ui/perspective-reveal";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { site } from "@/lib/site";

/**
 * Showroom en obras: mientras terminamos el lavado de cara no se enseñan renders del local, solo un aviso
 * de «acabando los últimos detalles» que devuelve al stock y al contacto. Cuando abra, se recupera
 * la versión con fotos del local (historial de git).
 * Gesto de la sección: la foto llega tumbada y se endereza con el scroll (PerspectiveReveal).
 */
export function ShowroomSection() {
  const t = useTranslations("home.showroom");

  return (
    <section className="container-x py-24 md:py-36">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Reveal y={12}>
            <p className="eyebrow mb-4 text-accent">{t("eyebrow")}</p>
          </Reveal>
          <SplitReveal as="h2" className="display hyphens-none text-4xl sm:text-5xl md:text-6xl xl:text-7xl">{t("title")}</SplitReveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-5">
          <p className="max-w-xl text-fg-muted md:text-lg">{t("lead")}</p>
          <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap">
            <Link href="/stock" className="btn btn-primary">
              {t("ctaStock")}
            </Link>
            <Link href="/contacto" className="btn btn-secondary">
              {t("ctaContact")}
            </Link>
          </div>
        </Reveal>
      </div>

      <PerspectiveReveal className="relative mt-12 aspect-[4/3] overflow-hidden rounded-card border border-line bg-bg-elev sm:aspect-[16/9] md:mt-16 lg:aspect-[21/9]">
        <Image src="/img/stock/showroom-obras.jpg" alt={t("imageAlt")} fill sizes="(min-width: 1440px) 1344px, 100vw" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-sm bg-accent px-2.5 py-1 tag text-accent-ink md:left-6 md:top-6">
          {t("badge")}
        </span>
        <p className="absolute inset-x-4 bottom-4 border-t border-line-strong pt-3 font-display text-base md:inset-x-6 md:bottom-6 md:text-lg">
          {site.address.street} · {site.address.postalCode} {site.address.city}
        </p>
      </PerspectiveReveal>
    </section>
  );
}
