"use client";

import { useEffect } from "react";
import { captureAttribution, track } from "@/lib/analytics";

/**
 * Medición global, montada una vez en el layout:
 * - guarda la procedencia de la visita (UTM) para adjuntarla al lead;
 * - emite `contact_click` al pulsar cualquier enlace de teléfono, WhatsApp o email.
 */
export function AnalyticsEvents() {
  useEffect(() => {
    captureAttribution();
    function onClick(e: MouseEvent) {
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      const href = a?.getAttribute("href") ?? "";
      const method = href.startsWith("tel:") ? "phone" : href.includes("wa.me/") ? "whatsapp" : href.startsWith("mailto:") ? "email" : null;
      if (method) track("contact_click", { method, page_path: window.location.pathname });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
