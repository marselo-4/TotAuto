import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { site } from "@/lib/site";

/**
 * Dominio público. En Vercel, si falta NEXT_PUBLIC_SITE_URL, se usa el dominio de producción del
 * proyecto para que canonical, sitemap y Open Graph nunca apunten a localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/** URL pública de una ruta en un idioma ("/" castellano sin prefijo, "/ca/…" catalán). */
export function localizedUrl(locale: string, path: string) {
  const clean = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? `${SITE_URL}${clean || "/"}` : `${SITE_URL}/${locale}${clean}`;
}

/** canonical + hreflang para una ruta. `path` sin prefijo de idioma, p. ej. "/stock". */
export function seoAlternates(locale: string, path: string): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = localizedUrl(l, path);
  languages["x-default"] = localizedUrl(routing.defaultLocale, path);
  return { canonical: localizedUrl(locale, path), languages };
}

type OgImage = { url: string; width?: number; height?: number; alt?: string };

/**
 * Metadatos completos de una página: título, descripción, canonical, hreflang y Open Graph con su URL.
 * Next no fusiona `openGraph` entre layout y página (lo sustituye entero), así que aquí va siempre completo.
 * `absoluteTitle` evita la plantilla «%s · Tot Auto» (para la home).
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
  absoluteTitle = false,
  robots,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: OgImage;
  absoluteTitle?: boolean;
  robots?: Metadata["robots"];
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: seoAlternates(locale, path),
    robots,
    openGraph: {
      title,
      description,
      url: localizedUrl(locale, path),
      siteName: site.name,
      type: "website",
      locale: locale === "ca" ? "ca_ES" : "es_ES",
      alternateLocale: locale === "ca" ? "es_ES" : "ca_ES",
      images: [image ?? { url: "/og.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/* ---------- Datos estructurados (JSON-LD) ---------- */

/** Identificador estable del negocio: las demás entidades (ofertas, servicios) lo referencian. */
export const DEALER_ID = `${SITE_URL}/#dealer`;

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: site.address.street,
  postalCode: site.address.postalCode,
  addressLocality: site.address.city,
  addressRegion: site.address.region,
  addressCountry: site.address.country,
};

/** El negocio local. Horario: el publicado en contacto (sábados solo con cita, no se declara). */
export function dealerJsonLd(locale: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": DEALER_ID,
    name: site.name,
    legalName: site.legalEntity,
    description,
    url: localizedUrl(locale, "/"),
    logo: `${SITE_URL}/brand/logo.svg`,
    image: `${SITE_URL}/og.jpg`,
    telephone: site.phone,
    email: site.email,
    address: postalAddress,
    geo: { "@type": "GeoCoordinates", latitude: site.address.lat, longitude: site.address.lng },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${site.address.lat},${site.address.lng}`,
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:30", closes: "13:30" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "19:30" },
    ],
    areaServed: ["Tàrrega", "Lleida", "Catalunya", "España"],
    foundingDate: "1986",
    knowsLanguage: ["es", "ca"],
  };
}

export function websiteJsonLd(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: site.name,
    url: localizedUrl(locale, "/"),
    inLanguage: locale,
    publisher: { "@id": DEALER_ID },
  };
}

/** Migas de pan. `items`: nombre y ruta sin prefijo de idioma, tras la home (que se añade sola). */
export function breadcrumbJsonLd(locale: string, items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: site.name, path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: localizedUrl(locale, it.path),
    })),
  };
}

/** Vendedor para las ofertas: referencia al negocio con lo mínimo por si se lee aislado. */
export const sellerRef = { "@type": "AutoDealer", "@id": DEALER_ID, name: site.name, telephone: site.phone, address: postalAddress };
