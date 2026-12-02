import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { HeroBackdrop, Marquee } from "@/components/inauguracion/motion-bits";
import { Lineup, type LineupCar } from "@/components/inauguracion/lineup";
import { LiveBadge, SignupCounter, SignupsProvider } from "@/components/inauguracion/signups";
import { SignupForm } from "@/components/inauguracion/signup-form";
import { createClient } from "@/lib/supabase/server";
import { coverOf, imageUrl, isOnDemand, listAvailableVehicles, vehicleTitle } from "@/lib/vehicles";
import { inauguration } from "@/lib/inauguracion";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.inauguration" });
  return pageMetadata({ locale, path: "/inauguracion", title: t("metaTitle"), description: t("metaDescription") });
}

const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.address.lat},${site.address.lng}`;

/** Altas en la tabla `waitlist` (solo el número). Si la base de datos no responde, cuenta la base. */
async function tableSignups(): Promise<number> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("waitlist_count");
    if (error) throw error;
    return data ?? 0;
  } catch (err) {
    console.error("[inauguracion] waitlist_count", err);
    return 0;
  }
}

/** Lineup: los coches que están físicamente en el showroom (nunca los «bajo pedido»). */
async function lineupCars(): Promise<LineupCar[]> {
  try {
    const all = await listAvailableVehicles();
    return all
      .filter((v) => !isOnDemand(v))
      .map((v) => {
        const cover = coverOf(v);
        return {
          id: v.id,
          href: `/stock/${v.slug}`,
          make: v.make,
          model: v.model,
          version: v.version,
          year: v.year,
          powerCv: v.power_cv,
          image: cover ? imageUrl(cover.path) : null,
          alt: cover?.alt ?? vehicleTitle(v),
        };
      });
  } catch (err) {
    console.error("[inauguracion] lineup", err);
    return [];
  }
}

export default async function InauguracionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.inauguration");
  const [tableCount, cars] = await Promise.all([tableSignups(), lineupCars()]);

  const dateText = inauguration.date
    ? new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Europe/Madrid" }).format(new Date(inauguration.date))
    : t("facts.dateTbc");
  const facts = [
    { label: t("facts.date"), value: dateText },
    { label: t("facts.place"), value: `${site.address.street} · ${site.address.city}` },
    { label: t("facts.access"), value: t("facts.accessText") },
  ];
  const program = (["one", "two", "three"] as const).map((k) => ({
    title: t(`program.items.${k}.title`),
    text: t(`program.items.${k}.text`),
  }));

  return (
    <SignupsProvider tableCount={tableCount}>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/inauguracion" }])} />

      {/* Hero: titular, contador y datos del evento */}
      <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
        <HeroBackdrop>
          <Image src="/img/stock/showroom-obras.jpg" alt={t("hero.imageAlt")} fill priority sizes="100vw" className="object-cover" />
        </HeroBackdrop>
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/80 to-transparent" />

        <div className="container-x relative w-full pb-8 pt-32 md:pb-10">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
            <div>
              <Reveal y={12}>
                <p className="eyebrow mb-5 text-accent">{t("hero.eyebrow")}</p>
              </Reveal>
              <SplitReveal as="h1" className="display hyphens-none text-[clamp(2.5rem,9.5vw,9rem)]" delay={0.1} masked={false}>
                {t("hero.title")}
              </SplitReveal>
              <p className="mt-6 max-w-xl text-lg text-fg-muted md:text-xl">{t("hero.lead")}</p>
              <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
                <a href="#apuntate" className="btn btn-primary">{t("hero.cta")}</a>
                <a href="#lineup" className="btn btn-secondary">{t("hero.ctaLineup")}</a>
              </div>
            </div>

            <div className="border-l-2 border-accent pl-5 lg:pb-1">
              <LiveBadge />
              <p className="display mt-3 text-7xl md:text-8xl">
                <SignupCounter />
              </p>
              <p className="mt-2 text-sm text-fg-muted">{t("counter.label")}</p>
            </div>
          </div>

          <dl className="mt-10 grid gap-x-10 gap-y-4 border-t border-line-strong pt-5 sm:grid-cols-3 md:mt-14">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="eyebrow">{f.label}</dt>
                <dd className="mt-1 font-display text-lg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Marquee words={t.raw("marquee") as string[]} />

      {/* El día */}
      <section className="container-x py-24 md:py-36">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal y={12}>
              <p className="eyebrow mb-4">{t("program.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-4xl md:text-5xl lg:sticky lg:top-28">
              {t("program.title")}
            </SplitReveal>
          </div>
          <Reveal as="ol" stagger={0.12} className="lg:col-span-7">
            {program.map((p, i) => (
              <li key={p.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-t border-line py-7 first:border-line-strong md:grid-cols-[5rem_1fr] md:py-9">
                <span className="tnum font-display text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-2xl md:text-3xl">{p.title}</h3>
                  <p className="mt-3 max-w-xl text-fg-muted">{p.text}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Lineup */}
      <section id="lineup" className="container-x scroll-mt-20 pb-24 md:pb-36">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <div>
            <Reveal y={12}>
              <p className="eyebrow mb-4 text-accent">{t("lineup.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-5xl md:text-7xl">{t("lineup.title")}</SplitReveal>
            <p className="mt-5 max-w-xl text-fg-muted md:text-lg">{t("lineup.lead")}</p>
          </div>
          <p className="tag rounded-sm border border-line-strong px-3 py-2 text-fg-muted">{t("lineup.count", { count: cars.length })}</p>
        </div>
        <Lineup cars={cars} />
      </section>

      {/* Alta */}
      <section id="apuntate" className="scroll-mt-16 border-y border-line bg-bg-elev">
        <div className="container-x grid gap-12 py-24 md:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal y={12}>
              <p className="eyebrow mb-4">{t("signup.eyebrow")}</p>
            </Reveal>
            <SplitReveal as="h2" className="display text-5xl md:text-6xl">{t("signup.title")}</SplitReveal>
            <p className="mt-6 max-w-md text-lg text-fg-muted">{t("signup.text")}</p>
            <Reveal className="mt-10 flex items-end gap-5 border-t border-line pt-6">
              <p className="display text-6xl md:text-7xl">
                <SignupCounter />
              </p>
              <div className="pb-1.5">
                <LiveBadge />
                <p className="mt-1 text-sm text-fg-muted">{t("counter.label")}</p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="rounded-card border border-line bg-bg-elev-2 p-6 md:p-9">
            <SignupForm />
          </Reveal>
        </div>
      </section>

      {/* Dónde */}
      <section className="container-x py-24 md:py-32">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow mb-4">{t("place.eyebrow")}</p>
            <h2 className="display text-4xl md:text-6xl">
              {site.address.street}
              <span className="block text-fg-muted">{site.address.postalCode} {site.address.city}</span>
            </h2>
          </div>
          <div className="grid gap-3 sm:flex sm:flex-wrap">
            <a href={mapsUrl} target="_blank" rel="noopener" className="btn btn-primary">{t("place.directions")}</a>
            <a href={whatsappLink(t("place.whatsappMessage"))} target="_blank" rel="noopener" className="btn btn-secondary">
              {t("place.whatsapp")}
            </a>
          </div>
        </Reveal>
      </section>
    </SignupsProvider>
  );
}
