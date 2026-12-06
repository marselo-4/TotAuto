"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const COOKIE = "ta_consent";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
// Uno o varios contenedores de GTM separados por comas
const GTM_IDS = (process.env.NEXT_PUBLIC_GTM_ID ?? "").split(",").map((x) => x.trim()).filter(Boolean);

type Consent = "granted" | "denied" | null;

function readConsent(): Consent {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=(granted|denied)`));
  return m ? (m[1] as Consent) : null;
}
function writeConsent(v: Exclude<Consent, null>) {
  document.cookie = `${COOKIE}=${v}; Max-Age=31536000; Path=/; SameSite=Lax`;
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    openCookieSettings?: () => void;
  }
}

/** Al retirar el consentimiento, borra las cookies de Google que se hubieran creado al aceptar. */
function clearAnalyticsCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host.replace(/^www\./, "")}`];
  for (const pair of document.cookie.split("; ")) {
    const name = pair.split("=")[0];
    if (!/^_(ga|gcl)/.test(name)) continue;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ""}`;
  }
}

// Las cuatro señales de Consent Mode v2 van juntas: el banner pide un único consentimiento
// (analítica + medición publicitaria de Google) y Google solo cuenta como aceptado el que las concede todas.
const SIGNALS = ["analytics_storage", "ad_storage", "ad_user_data", "ad_personalization"] as const;
const consentState = (v: "granted" | "denied") => Object.fromEntries(SIGNALS.map((s) => [s, v]));

// Google solo interpreta como orden de gtag el objeto `arguments`; un array normal lo ignora
// (el consentimiento no se actualizaría hasta recargar la página).
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

// Estado compartido para que el enlace "Cookies" del pie pueda reabrir el banner.
const listeners = new Set<() => void>();
let openRequested = false;
// Elemento que tenía el foco al reabrir el banner (el botón del pie), para devolvérselo al decidir
let returnFocusTo: HTMLElement | null = null;
const subscribe = (cb: () => void) => (listeners.add(cb), () => listeners.delete(cb));
const getOpen = () => openRequested;
const getServerOpen = () => false;
export function openCookieSettings() {
  returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  openRequested = true;
  listeners.forEach((cb) => cb());
}

/**
 * Banner de cookies + Google Tag Manager (o GA4 directo si no hay GTM) con Consent Mode v2:
 * Google se carga siempre con el consentimiento denegado por defecto (sin cookies, sin identificar)
 * y las cuatro señales (analítica y publicidad) pasan a "granted" solo si el usuario acepta. La decisión se guarda un año. Quien ya aceptó
 * recupera el consentimiento en el mismo script que fija el valor por defecto, antes de cargar GTM,
 * para que la primera página vista (la que trae la campaña) no salga como denegada.
 */
export function CookieConsent() {
  const t = useTranslations("cookies");
  const [consent, setConsent] = useState<Consent | "unknown">("unknown");
  const requested = useSyncExternalStore(subscribe, getOpen, getServerOpen);
  const firstBtn = useRef<HTMLButtonElement>(null);

  // Reabierto desde el pie: el foco va al banner para no obligar a recorrer toda la página
  useEffect(() => {
    if (requested) firstBtn.current?.focus();
  }, [requested]);

  useEffect(() => {
    // Lectura de cookie en el cliente, tras la hidratación
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(readConsent());
  }, []);

  function decide(v: "granted" | "denied") {
    writeConsent(v);
    // La decisión se aplica al momento, también al retirarla: sin esperar a recargar la página
    gtag("consent", "update", consentState(v));
    if (v === "denied") clearAnalyticsCookies();
    setConsent(v);
    const wasRequested = openRequested;
    openRequested = false;
    listeners.forEach((cb) => cb());
    if (wasRequested) returnFocusTo?.focus();
    returnFocusTo = null;
  }

  const show = consent === null || requested;

  return (
    <>
      {(GTM_IDS.length > 0 || GA_ID) && (
        <Script id="ga-consent-default" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
if(/(?:^|; )${COOKIE}=granted/.test(document.cookie))gtag('consent','update',${JSON.stringify(consentState("granted"))});`}
        </Script>
      )}
      {GTM_IDS.length > 0 ? (
        // Con GTM, GA4 y el resto de etiquetas se gestionan dentro del contenedor (que hereda el consentimiento)
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
${JSON.stringify(GTM_IDS)}.forEach(function(id){var f=document.getElementsByTagName('script')[0],j=document.createElement('script');j.async=true;
j.src='https://www.googletagmanager.com/gtm.js?id='+id;f.parentNode.insertBefore(j,f);});`}
        </Script>
      ) : (
        GA_ID && (
          <>
            <Script id="ga-config" strategy="afterInteractive">
              {`gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
            </Script>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          </>
        )
      )}

      {show && (
        <div
          // No es modal (la página sigue usable): región con nombre, no diálogo
          role="region"
          aria-labelledby="cookie-title"
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-md flex-col gap-3 rounded-card border border-line bg-bg-elev/95 px-4 py-3 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:gap-4 md:inset-x-auto md:left-6 md:bottom-6 md:max-w-lg"
        >
          <p id="cookie-title" className="sr-only">{t("title")}</p>
          <p className="text-xs leading-snug text-fg-muted">
            {t("text")}{" "}
            <Link href="/legal/cookies" className="text-fg underline underline-offset-4">{t("more")}</Link>
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              ref={firstBtn}
              type="button"
              onClick={() => decide("granted")}
              className="btn btn-primary min-h-9! px-3.5! py-2! text-xs!"
            >
              {t("accept")}
            </button>
            <button
              type="button"
              onClick={() => decide("denied")}
              className="btn btn-secondary min-h-9! px-3.5! py-2! text-xs!"
            >
              {t("reject")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Enlace del pie que reabre el banner. */
export function CookieSettingsLink({ className = "" }: { className?: string }) {
  const t = useTranslations("cookies");
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {t("manage")}
    </button>
  );
}
