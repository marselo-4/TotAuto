import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listAvailableVehicles } from "@/lib/vehicles";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";

/** Stock en la home: hasta seis coches, recuento y salida clara al stock completo o a la importación. */
export async function FeaturedStock() {
  const t = await getTranslations("home.featured");
  const all = await listAvailableVehicles();
  const vehicles = all.slice(0, 6);

  if (vehicles.length === 0) {
    return (
      <section className="container-x py-24 md:py-36">
        <Reveal className="grid gap-8 rounded-card border border-line bg-bg-elev p-7 md:grid-cols-2 md:items-center md:p-12">
          <div>
            <p className="eyebrow mb-4 text-accent">{t("eyebrow")}</p>
            <h2 className="display text-4xl md:text-6xl">{t("emptyTitle")}</h2>
          </div>
          <div>
            <p className="max-w-md text-lg text-fg-muted">{t("emptyText")}</p>
            <Link href="/importacion" className="mt-8 btn btn-primary">
              {t("emptyCta")}
            </Link>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section className="container-x py-24 md:py-36">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <Reveal y={12}>
            <p className="eyebrow mb-4 text-accent">{t("eyebrow")}</p>
          </Reveal>
          <SplitReveal as="h2" className="display hyphens-none text-4xl sm:text-5xl md:text-7xl">{t("title")}</SplitReveal>
        </div>
        <Reveal y={12} className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="tag tnum rounded-sm border border-line-strong px-3 py-2 text-fg-muted">{t("count", { count: all.length })}</p>
          <Link href="/stock" className="btn btn-primary">
            {t("all")}
          </Link>
        </Reveal>
      </div>
      {/* En móvil, carrusel horizontal: seis tarjetas apiladas ocuparían varias pantallas */}
      <Reveal
        as="ul"
        stagger={0.12}
        className="-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden"
      >
        {vehicles.map((v) => (
          <li key={v.id} className="w-[85%] flex-none snap-start sm:w-auto">
            <VehicleCard vehicle={v} />
          </li>
        ))}
      </Reveal>
      <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line-strong pt-6">
        <p className="text-fg-muted">
          {t("importLead")}{" "}
          <Link href="/importacion" className="group text-fg underline-offset-4 hover:underline">
            {t("importCta")} <span aria-hidden="true" className="inline-block text-accent transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </p>
        {all.length > vehicles.length && (
          <Link href="/stock" className="group text-sm text-fg-muted transition-colors hover:text-fg">
            {t("all")} <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        )}
      </Reveal>
    </section>
  );
}
