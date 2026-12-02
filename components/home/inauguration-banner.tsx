import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/reveal";
import { LiveBadge, SignupCounter, SignupsProvider } from "@/components/inauguracion/signups";
import { tableSignups } from "@/lib/inauguracion-data";
import { inauguration } from "@/lib/inauguracion";

/**
 * Banner temporal de la inauguración en la home: toda la tarjeta enlaza a /inauguracion.
 * Se apaga con `homeBanner: false` en lib/inauguracion.ts (o quitando <InaugurationBanner /> de la home).
 */
export async function InaugurationBanner() {
  if (!inauguration.homeBanner) return null;
  const [t, counter, tableCount] = await Promise.all([
    getTranslations("home.inaugurationBanner"),
    getTranslations("pages.inauguration.counter"),
    tableSignups(),
  ]);

  return (
    <section className="container-x pt-10 md:pt-14">
      <Reveal>
        <SignupsProvider tableCount={tableCount}>
          <Link
            href="/inauguracion"
            className="group relative isolate block overflow-hidden rounded-card border border-accent/40 bg-bg-elev transition-colors duration-300 hover:border-accent"
          >
            {/* Fondo: el coche bajo la funda, muy tenue, que se acerca al pasar el ratón */}
            <Image
              src="/img/stock/showroom-obras.jpg"
              alt=""
              fill
              sizes="(min-width: 1440px) 1344px, 100vw"
              className="-z-20 object-cover opacity-30 transition-transform duration-[1400ms] ease-out group-hover:scale-105"
            />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-bg-elev via-bg-elev/85 to-bg-elev/30" />
            {/* Destello que cruza la tarjeta cada pocos segundos */}
            <span aria-hidden="true" className="animate-sheen pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/3 bg-gradient-to-r from-transparent via-accent/15 to-transparent" />
            {/* Filo de acento que se dibuja al pasar el ratón */}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />

            <div className="grid items-center gap-8 p-6 md:p-10 lg:grid-cols-[1fr_auto] lg:gap-14">
              <div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="rounded-sm bg-accent px-2.5 py-1 tag text-accent-ink">{t("badge")}</span>
                  <LiveBadge />
                </div>
                <h2 className="display mt-5 hyphens-none text-3xl md:text-4xl xl:text-5xl">{t("title")}</h2>
                <p className="mt-4 max-w-xl text-fg-muted md:text-lg">{t("text")}</p>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-14 lg:pt-0">
                <div>
                  <p className="display text-6xl md:text-7xl">
                    <SignupCounter />
                  </p>
                  <p className="mt-1 text-sm text-fg-muted">{counter("label")}</p>
                </div>
                <span className="btn btn-primary shrink-0">
                  {t("cta")}
                  <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </div>
            </div>
          </Link>
        </SignupsProvider>
      </Reveal>
    </section>
  );
}
