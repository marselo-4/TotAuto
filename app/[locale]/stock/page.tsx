import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { Reveal } from "@/components/ui/reveal";
import { breadcrumbJsonLd, localizedUrl, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { site, whatsappLink } from "@/lib/site";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { StockFiltersBar } from "@/components/stock/stock-filters";
import { listMakes, listVehicles, parseStockFilters, vehicleTitle } from "@/lib/vehicles";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.stock" });
  return pageMetadata({ locale, path: "/stock", title: t("metaTitle"), description: t("metaDescription") });
}

// Filas de cierre (importación y compra), como el cartel de la inauguración
const ROW =
  "group grid grid-cols-[3rem_1fr] gap-x-4 gap-y-6 border-t border-line py-9 first:border-line-strong md:py-12 lg:grid-cols-[5rem_1fr_auto] lg:items-end lg:gap-x-10";
const NUM = "tnum font-display text-sm text-accent lg:self-start lg:pt-1";
const TITLE = "display text-3xl transition-transform duration-500 ease-out md:text-5xl lg:group-hover:translate-x-3";

export default async function StockPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const filters = parseStockFilters(await searchParams);
  const [t, stock, imp, common, vehicles, makes] = await Promise.all([
    getTranslations("pages.stock"),
    getTranslations("stock"),
    getTranslations("pages.import"),
    getTranslations("common"),
    listVehicles(filters),
    listMakes(),
  ]);

  const hasFilters = Boolean(filters.make || filters.fuel || filters.gearbox || filters.priceMax || filters.availability);

  // La lista solo se declara para el listado completo: un filtro sin resultados no debe emitir una lista vacía
  const jsonLd: object[] = [breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/stock" }])];
  if (!hasFilters && vehicles.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t("metaTitle"),
      numberOfItems: vehicles.length,
      itemListElement: vehicles.map((v, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${vehicleTitle(v)} ${v.year}`,
        url: localizedUrl(locale, `/stock/${v.slug}`),
      })),
    });
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageIntro eyebrow="Tot Auto" title={t("title")} lead={t("lead")} />
      <section className="container-x pb-20 md:pb-28">
        <Suspense>
          <StockFiltersBar makes={makes} filters={filters} count={vehicles.length} />
        </Suspense>
        {vehicles.length === 0 && hasFilters ? (
          // Filtros sin resultados: no es que no haya stock, es que no encaja
          <div className="mt-8 grid gap-6 rounded-card border border-line bg-bg-elev p-7 md:grid-cols-2 md:items-center md:p-10">
            <div>
              <p className="font-display text-2xl md:text-3xl">{stock("emptyFilteredTitle")}</p>
              <p className="mt-3 max-w-md text-fg-muted">{stock("emptyFilteredText")}</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/stock" scroll={false} className="btn btn-secondary">
                {stock("filters.clear")}
              </Link>
              <Link href="/importacion" className="btn btn-primary">
                {t("importCard.cta")}
              </Link>
            </div>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="mt-8 grid gap-6 rounded-card border border-line bg-bg-elev p-7 md:grid-cols-2 md:items-center md:p-10">
            <div>
              <p className="font-display text-2xl md:text-3xl">{t("emptyTitle")}</p>
              <p className="mt-3 max-w-md text-fg-muted">{t("emptyText")}</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/importacion" className="btn btn-primary">
                {t("importCard.cta")}
              </Link>
              <a href={whatsappLink(common("whatsappMessage"))} target="_blank" rel="noopener" className="btn btn-secondary">
                {common("whatsapp")}
              </a>
            </div>
          </div>
        ) : (
          <ul className="grid gap-5 pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <li key={v.id}>
                <VehicleCard vehicle={v} headingLevel="h2" />
              </li>
            ))}
            {/* Última tarjeta: la importación a medida como respuesta a "no está el mío" */}
            <li>
              <Link
                href="/importacion"
                className="group flex h-full min-h-72 flex-col justify-between rounded-card border border-dashed border-line-strong p-6 transition-colors hover:border-accent"
              >
                <p className="eyebrow text-accent">{t("importCard.eyebrow")}</p>
                <div>
                  <p className="font-display text-2xl md:text-3xl">{t("importCard.title")}</p>
                  <p className="mt-3 text-sm text-fg-muted">{t("importCard.text")}</p>
                  <p className="mt-5 text-sm text-accent">
                    {t("importCard.cta")} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </div>
              </Link>
            </li>
          </ul>
        )}
        <p className="mt-8 text-fg-muted">
          {t("wallapopText")}{" "}
          <a href={site.wallapop} target="_blank" rel="noopener" className="group text-fg underline-offset-4 hover:underline">
            {t("wallapopCta")} <span aria-hidden="true" className="inline-block text-accent transition-transform duration-300 group-hover:translate-x-1">→</span>
          </a>
        </p>
      </section>

      {/* Lo que vende el negocio además del stock: importación a medida y compra de coches */}
      <section className="container-x pb-24 md:pb-32">
        <Reveal stagger={0.1} className="border-b border-line">
          <div className={ROW}>
            <span aria-hidden="true" className={NUM}>01</span>
            <div className="min-w-0">
              <p className="eyebrow mb-3 text-accent">{imp("eyebrow")}</p>
              <h2 className={TITLE}>{imp("title")}</h2>
              <p className="mt-4 max-w-xl text-fg-muted">{imp("lead")}</p>
            </div>
            <div className="col-start-2 lg:col-start-3">
              <Link href="/importacion" className="btn btn-primary">
                {t("importCard.cta")}
              </Link>
            </div>
          </div>
          <div className={ROW}>
            <span aria-hidden="true" className={NUM}>02</span>
            <div className="min-w-0">
              <p className="eyebrow mb-3">{t("sellCard.eyebrow")}</p>
              <h2 className={TITLE}>{t("sellCard.title")}</h2>
              <p className="mt-4 max-w-xl text-fg-muted">{t("sellCard.text")}</p>
            </div>
            <div className="col-start-2 flex flex-wrap items-center gap-4 lg:col-start-3 lg:justify-end">
              <Link href="/vende-tu-coche" className="btn btn-secondary">
                {t("sellCard.cta")}
              </Link>
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="tnum text-sm text-fg-muted hover:text-fg">
                {site.phone}
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
