import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/page-intro";
import { breadcrumbJsonLd, dealerJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { LeadForm } from "@/components/vehicle/lead-form";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.contact" });
  return pageMetadata({ locale, path: "/contacto", title: t("metaTitle"), description: t("metaDescription") });
}

const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.address.lat},${site.address.lng}`;

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, meta] = await Promise.all([getTranslations("pages.contact"), getTranslations("meta")]);

  return (
    <>
      <JsonLd data={[dealerJsonLd(locale, meta("defaultDescription")), breadcrumbJsonLd(locale, [{ name: t("metaTitle"), path: "/contacto" }])]} />
      <PageIntro eyebrow="Tot Auto" title={t("title")} lead={t("lead")} />

      <section className="container-x grid gap-12 pb-32 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <ul className="grid gap-3">
            <li>
              <a href={whatsappLink(t("whatsappMessage"))} target="_blank" rel="noopener" className="block rounded-card border border-line bg-bg-elev p-5 transition-colors hover:border-accent">
                <p className="eyebrow">WhatsApp</p>
                <p className="mt-2 text-lg">{t("whatsapp")}</p>
              </a>
            </li>
            <li>
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="block rounded-card border border-line bg-bg-elev p-5 transition-colors hover:border-accent">
                <p className="eyebrow">{t("phone")}</p>
                <p className="mt-2 text-lg">{site.phone}</p>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="block rounded-card border border-line bg-bg-elev p-5 transition-colors hover:border-accent">
                <p className="eyebrow">Email</p>
                <p className="mt-2 text-lg">{site.email}</p>
              </a>
            </li>
            <li>
              <a href={mapsUrl} target="_blank" rel="noopener" className="block rounded-card border border-line bg-bg-elev p-5 transition-colors hover:border-accent">
                <p className="eyebrow">{t("address")}</p>
                <p className="mt-2 text-lg">{site.address.street}</p>
                <p className="text-sm text-fg-muted">{site.address.postalCode} {site.address.city} ({site.address.region}) · {t("directions")} →</p>
              </a>
            </li>
          </ul>
          <div className="mt-6 border-t border-line pt-5">
            <p className="eyebrow">{t("visits")}</p>
            <p className="mt-2 text-fg-muted">{t("visitsText")}</p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7">
          <div id="cita" className="scroll-mt-28 rounded-card border border-line bg-bg-elev p-7 md:p-10">
          <p className="eyebrow mb-3">{t("form.eyebrow")}</p>
          <h2 className="display text-3xl md:text-4xl">{t("form.title")}</h2>
          <p className="mt-3 max-w-md text-sm text-fg-muted">{t("form.text")}</p>
          <div className="mt-6">
            <LeadForm
              type="contact"
              messagePlaceholder={t("form.messagePlaceholder")}
              submitLabel={t("form.send")}
              okTitle={t("form.okTitle")}
              okText={t("form.okText")}
              extraFields={[
                { name: "reason", label: t("form.reason"), options: [0, 1, 2, 3].map((i) => t(`form.reasons.${i}`)), full: true },
                { name: "day", label: t("form.day"), type: "date" },
                { name: "slot", label: t("form.slot"), options: [0, 1, 2].map((i) => t(`form.slots.${i}`)) },
              ]}
            />
          </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
