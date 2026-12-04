import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { VehicleGallery } from "@/components/vehicle/vehicle-gallery";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { LeadForm } from "@/components/vehicle/lead-form";
import { BodyPortal } from "@/components/ui/body-portal";
import { Reveal } from "@/components/ui/reveal";
import {
  countryName,
  formatKm,
  formatPrice,
  getVehicleBySlug,
  imageUrl,
  isOnDemand,
  listRelatedVehicles,
  sortedImages,
  vehicleTitle,
} from "@/lib/vehicles";
import { site, whatsappLink } from "@/lib/site";
import { breadcrumbJsonLd, localizedUrl, pageMetadata, sellerRef } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { ViewItem } from "@/components/analytics/view-item";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const v = await getVehicleBySlug(slug);
  if (!v) return {};
  const t = await getTranslations({ locale, namespace: "vehicle" });
  const title = `${vehicleTitle(v)} ${v.year}`;
  const cover = sortedImages(v)[0];
  const onDemand = isOnDemand(v);
  return pageMetadata({
    locale,
    path: `/stock/${slug}`,
    title: t(onDemand ? "metaTitleOnDemand" : "metaTitle", { title }),
    description: t(onDemand ? "metaDescriptionOnDemand" : "metaDescription", {
      title,
      km: formatKm(v.km, locale),
      price: formatPrice(v.price_eur, locale),
    }),
    image: cover ? { url: imageUrl(cover.path), alt: cover.alt ?? title } : undefined,
    // Un coche vendido sigue visible para quien llega por un enlace, pero no se indexa
    robots: v.status === "sold" ? { index: false, follow: true } : undefined,
  });
}

export default async function VehiclePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const v = await getVehicleBySlug(slug);
  if (!v) notFound();
  const [t, stock, pages, related] = await Promise.all([
    getTranslations("vehicle"),
    getTranslations("stock"),
    getTranslations("pages.stock"),
    listRelatedVehicles(v.id),
  ]);
  const pageUrl = localizedUrl(locale, `/stock/${slug}`);
  const currentLocale = await getLocale();

  const title = vehicleTitle(v);
  const images = sortedImages(v).map((img) => ({ src: imageUrl(img.path), alt: img.alt ?? title }));
  const description = (currentLocale === "ca" ? v.description_ca : v.description_es) ?? v.description_es ?? "";
  const onDemand = isOnDemand(v);
  const wa = whatsappLink(t(onDemand ? "whatsappMessageOnDemand" : "whatsappMessage", { title, year: v.year }));

  const specs: Array<[string, string | null]> = [
    [t("specs.year"), String(v.year)],
    [t("specs.km"), formatKm(v.km, locale)],
    [t("specs.fuel"), stock(`fuel.${v.fuel}`)],
    [t("specs.gearbox"), stock(`gearbox.${v.gearbox}`)],
    [t("specs.power"), v.power_cv ? `${v.power_cv} CV` : null],
    [t("specs.color"), v.color],
    [t("specs.origin"), v.imported ? t("specs.importedFrom", { country: countryName(v.origin_country, locale) ?? "—" }) : t("specs.national")],
    [t("specs.registration"), v.registered_es ? t("specs.registeredYes") : t("specs.registeredNo")],
    [t("specs.warranty"), v.warranty],
    [t("specs.vat"), v.vat_deductible ? t("specs.vatYes") : t("specs.vatNo")],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${title} ${v.year}`,
    url: pageUrl,
    description: description || undefined,
    itemCondition: "https://schema.org/UsedCondition",
    brand: { "@type": "Brand", name: v.make },
    model: v.model,
    vehicleModelDate: String(v.year),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: v.km, unitCode: "KMT" },
    fuelType: stock(`fuel.${v.fuel}`),
    vehicleTransmission: stock(`gearbox.${v.gearbox}`),
    vehicleEngine: v.power_cv
      ? { "@type": "EngineSpecification", enginePower: { "@type": "QuantitativeValue", value: v.power_cv, unitText: "CV" } }
      : undefined,
    color: v.color ?? undefined,
    image: images.length ? images.map((i) => i.src) : undefined,
    offers: {
      "@type": "Offer",
      url: pageUrl,
      price: v.price_eur,
      priceCurrency: "EUR",
      itemCondition: "https://schema.org/UsedCondition",
      availability: v.status !== "available" ? "https://schema.org/SoldOut" : onDemand ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
      seller: sellerRef,
    },
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [
            { name: pages("metaTitle"), path: "/stock" },
            { name: `${title} ${v.year}`, path: `/stock/${slug}` },
          ]),
          jsonLd,
        ]}
      />
      <ViewItem
        value={v.price_eur}
        item={{ item_id: v.slug, item_name: title, item_brand: v.make, item_category: onDemand ? "bajo_pedido" : "stock", item_variant: String(v.year) }}
      />
      <article className="container-x pb-32 pt-28 md:pb-24 md:pt-36">
        <nav aria-label="breadcrumb" className="mb-6 text-sm text-fg-muted">
          <Link href="/stock" className="hover:text-fg">← {t("backToStock")}</Link>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-7">
            <VehicleGallery images={images} make={v.make} />
          </div>

          <div className="min-w-0 lg:col-span-5">
            <p className="eyebrow text-accent">{v.make}</p>
            <h1 className="display mt-2 text-4xl md:text-5xl">
              <span className="sr-only">{v.make} </span>
              {v.model}{" "}
              {v.version && <span className="block text-fg-muted">{v.version}</span>}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-muted">
              <span>{v.year}</span>
              <span aria-hidden="true">·</span>
              <span>{formatKm(v.km, locale)}</span>
              {v.power_cv && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{v.power_cv} CV</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{stock(`gearbox.${v.gearbox}`)}</span>
            </div>

            <div className="mt-8 flex flex-wrap items-end gap-3">
              <p className="font-display tnum text-4xl sm:text-5xl">{formatPrice(v.price_eur, locale)}</p>
              {v.status === "reserved" && <span className="mb-2 rounded-sm bg-bg-elev-2 px-2.5 py-1 tag">{stock("reserved")}</span>}
              {v.status === "sold" && <span className="mb-2 rounded-sm bg-bg-elev-2 px-2.5 py-1 tag">{stock("sold")}</span>}
              {onDemand && v.status === "available" && <span className="mb-2 rounded-sm border border-line-strong px-2.5 py-1 tag">{t("onDemand.badge")}</span>}
            </div>
            {onDemand ? (
              <p className="mt-2 text-sm text-fg-muted">{t("onDemand.price")}</p>
            ) : (
              v.vat_deductible && <p className="mt-2 tag text-fg-faint">{stock("vatDeductible")}</p>
            )}

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a href={wa} target="_blank" rel="noopener" className="btn btn-primary">
                {t("ctaWhatsapp")}
              </a>
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="btn btn-secondary">
                {t("ctaCall")} · {site.phone}
              </a>
            </div>
            <p className="mt-4 text-sm">
              <Link href="/contacto#cita" className="text-fg underline underline-offset-4 hover:text-accent">
                {t("ctaVisit")} →
              </Link>
            </p>

            <p className="mt-4 text-sm text-fg-muted">
              {t("importHint")}{" "}
              <Link href="/importacion" className="text-fg underline-offset-4 hover:underline">
                {t("importHintCta")} →
              </Link>
            </p>

            {onDemand && (
              <div className="mt-10 rounded-card border border-line bg-bg-elev p-6">
                <p className="eyebrow mb-2 text-accent">{stock("onDemand")}</p>
                <p className="font-display text-2xl">{t("onDemand.title")}</p>
                <p className="mt-3 text-sm text-fg-muted">{t("onDemand.text")}</p>
                <ul className="mt-4 grid gap-2 text-sm">
                  {[0, 1, 2].map((i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden="true" className="text-accent">✓</span>
                      <span>{t(`onDemand.items.${i}`)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-fg-faint">{t("onDemand.note")}</p>
              </div>
            )}

            {description && <p className="mt-10 whitespace-pre-line break-words text-lg leading-relaxed text-fg-muted">{description}</p>}

            <dl className="mt-10 grid grid-cols-2 gap-x-6 border-t border-line-strong">
              {specs
                .filter(([, val]) => val)
                .map(([label, val]) => (
                  <div key={label} className="border-b border-line py-3">
                    <dt className="tag text-fg-faint">{label}</dt>
                    <dd className="mt-1">{val}</dd>
                  </div>
                ))}
            </dl>
            {v.service_history && (
              <div className="mt-6">
                <p className="tag text-fg-faint">{t("specs.history")}</p>
                <p className="mt-1 text-fg-muted">{v.service_history}</p>
              </div>
            )}
          </div>
        </div>

        {/* Formulario */}
        <Reveal className="mt-20 grid gap-10 rounded-card border border-line bg-bg-elev p-7 md:grid-cols-2 md:p-12">
          <div>
            <p className="eyebrow mb-4 text-accent">{t("askEyebrow")}</p>
            <h2 className="display text-4xl md:text-5xl">{t("askTitle")}</h2>
            <p className="mt-4 max-w-md text-fg-muted">{t("askText")}</p>
          </div>
          <LeadForm type="vehicle" vehicleId={v.id} defaultMessage={t("askDefault", { title, year: v.year })} submitLabel={t("askSubmit")} />
        </Reveal>

        {related.length > 0 && (
          <section className="mt-24 border-t border-line-strong pt-12 md:mt-32 md:pt-16">
            <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-10">
              <h2 className="display text-4xl md:text-5xl">{t("related")}</h2>
              <Link href="/stock" className="whitespace-nowrap text-sm text-fg-muted hover:text-fg">{t("backToStock")} →</Link>
            </Reveal>
            <Reveal as="ul" stagger={0.1} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id}>
                  <VehicleCard vehicle={r} />
                </li>
              ))}
            </Reveal>
          </section>
        )}
      </article>

      {/* Barra fija en móvil (en <body>, fuera del template animado) */}
      <BodyPortal>
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-bg/90 p-3 backdrop-blur md:hidden">
        <a href={wa} target="_blank" rel="noopener" className="flex-1 btn btn-primary">
          WhatsApp
        </a>
        <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="flex-1 btn btn-secondary">
          {t("ctaCall")}
        </a>
      </div>
      </BodyPortal>
    </>
  );
}
