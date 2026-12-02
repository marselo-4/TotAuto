import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Tilt } from "@/components/ui/tilt";
import { STOCK_PHOTO, coverOf, formatKm, formatPrice, imageUrl, isOnDemand, type VehicleWithImages } from "@/lib/vehicle-format";

export function VehicleCard({ vehicle, headingLevel = "h3" }: { vehicle: VehicleWithImages; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const t = useTranslations("stock");
  const locale = useLocale();
  const cover = coverOf(vehicle);
  const title = `${vehicle.make} ${vehicle.model}`;

  return (
    // Tilt: profundidad con ratón (unos grados y un brillo); en táctil es un contenedor normal.
    <Tilt max={4} className="h-full rounded-card">
    <article className="group relative h-full overflow-hidden rounded-card border border-line bg-bg-elev transition-colors duration-300 hover:border-line-strong">
      <Link href={`/stock/${vehicle.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-bg-elev-2">
          {cover ? (
            <Image
              src={imageUrl(cover.path)}
              alt={cover.alt ?? title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            // Sin fotos propias (p. ej. bajo pedido: nunca se publican las del anuncio de origen):
            // foto de stock genérica, marcada como orientativa.
            <>
              <Image
                src={STOCK_PHOTO}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-3 right-3 rounded-sm bg-bg/70 px-2 py-0.5 tag text-fg-muted backdrop-blur">
                {t("stockPhoto")}
              </span>
            </>
          )}
          <div className="absolute left-4 top-4 flex gap-2">
            {vehicle.status === "reserved" && <Badge>{t("reserved")}</Badge>}
            {vehicle.status === "sold" && <Badge>{t("sold")}</Badge>}
            {vehicle.featured && vehicle.status === "available" && <Badge accent>{t("featured")}</Badge>}
            {isOnDemand(vehicle) && vehicle.status !== "sold" && <Badge>{t("onDemand")}</Badge>}
          </div>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="eyebrow">{vehicle.make}</p>
          <Heading className="mt-1 line-clamp-2 font-display text-2xl">
            {vehicle.model}
            {vehicle.version && <span className="text-fg-muted"> · {vehicle.version}</span>}
          </Heading>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
            <li>{vehicle.year}</li>
            <li>{formatKm(vehicle.km, locale)}</li>
            {vehicle.power_cv && <li>{vehicle.power_cv} CV</li>}
            <li>{t(`gearbox.${vehicle.gearbox}`)}</li>
          </ul>
          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <div>
              <p className="font-display tnum text-2xl">{formatPrice(vehicle.price_eur, locale)}</p>
              {isOnDemand(vehicle) ? (
                <p className="mt-1 tag text-fg-faint">{t("onDemandPrice")}</p>
              ) : (
                vehicle.vat_deductible && <p className="mt-1 tag text-fg-faint">{t("vatDeductible")}</p>
              )}
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-accent">
              {t("viewCar")}
              <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1 group-focus-within:translate-x-1">→</span>
            </span>
          </div>
        </div>
      </Link>
    </article>
    </Tilt>
  );
}

function Badge({ children, accent = false }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      className={`rounded-sm px-2.5 py-1 tag backdrop-blur ${
        accent ? "bg-accent text-accent-ink" : "bg-bg/70 text-fg"
      }`}
    >
      {children}
    </span>
  );
}
