/**
 * Eventos de medición hacia el dataLayer de Google Tag Manager.
 * Nunca incluyen datos personales (nombre, teléfono, email ni mensaje): solo qué pasó y dónde.
 * Las etiquetas del contenedor respetan el consentimiento (Consent Mode v2).
 */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

/* ---------- Atribución de campañas ---------- */

const KEY = "ta_attr";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
// Identificadores de clic de Google Ads: solo se guardan si el usuario ha aceptado las cookies
const CLICK_IDS = ["gclid", "gbraid", "wbraid"] as const;

export type Attribution = Partial<Record<(typeof UTM)[number] | (typeof CLICK_IDS)[number] | "landing_path" | "referrer", string>>;

const hasConsent = () => /(?:^|; )ta_consent=granted/.test(document.cookie);

/** Al aterrizar: guarda en la sesión de dónde viene la visita (primer toque de la sesión). */
export function captureAttribution() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Attribution | null;
    const q = new URLSearchParams(window.location.search);
    const next: Attribution = stored ?? {};
    if (!stored) {
      next.landing_path = window.location.pathname;
      // Solo el dominio de procedencia, y solo si es externo
      try {
        const host = document.referrer ? new URL(document.referrer).hostname : "";
        if (host && host !== window.location.hostname) next.referrer = host;
      } catch {}
    }
    for (const k of UTM) {
      const v = q.get(k);
      if (v && !next[k]) next[k] = v.slice(0, 200);
    }
    if (hasConsent()) {
      for (const k of CLICK_IDS) {
        const v = q.get(k);
        if (v) next[k] = v.slice(0, 200);
      }
    }
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sin almacenamiento (modo privado estricto): la visita sigue sin atribución
  }
}

/** Lo guardado, para adjuntarlo al lead. */
export function readAttribution(): Attribution {
  try {
    const a = (JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Attribution | null) ?? {};
    if (!hasConsent()) for (const k of CLICK_IDS) delete a[k];
    return a;
  } catch {
    return {};
  }
}
