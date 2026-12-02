import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { site } from "@/lib/site";

/**
 * Showroom en obras: mientras terminamos el lavado de cara no se enseñan renders del local, solo un aviso
 * de «acabando los últimos detalles» que devuelve al stock y al contacto. Cuando abra, se recupera
 * la versión con fotos del local (historial de git).
 */
export function ShowroomSection() {
  const t = useTranslations("home.showroom");

  return (
    <section className="container-x py-24 md:py-36">
      <div className="grid overflow-hidden rounded-card border border-line bg-bg-elev md:grid-cols-12">
        <Reveal className="relative aspect-[16/10] md:col-span-7 md:aspect-auto md:min-h-[28rem]">
          <Image src="/img/stock/showroom-obras.jpg" alt={t("imageAlt")} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
          <span className="absolute left-4 top-4 rounded-sm bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-ink">
            {t("badge")}
          </span>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col justify-center p-7 md:col-span-5 md:p-12">
          <p className="eyebrow mb-4">{t("eyebrow")}</p>
          <SplitReveal as="h2" className="display text-4xl lg:text-5xl">{t("title")}</SplitReveal>
          <p className="mt-6 text-fg-muted md:text-lg">{t("lead")}</p>
          <p className="mt-6 text-sm text-fg-faint">
            {site.address.street} · {site.address.postalCode} {site.address.city}
          </p>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
            <Link href="/stock" className="rounded-sm bg-accent px-5 py-3 text-center btn-label text-accent-ink hover:opacity-90">
              {t("ctaStock")}
            </Link>
            <Link href="/contacto" className="rounded-sm border border-line-strong px-5 py-3 text-center btn-label hover:border-fg">
              {t("ctaContact")}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
