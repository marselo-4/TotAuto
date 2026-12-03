"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { whatsappLink } from "@/lib/site";
import { readAttribution, track } from "@/lib/analytics";

type Status = "idle" | "sending" | "ok" | "error";

export type ExtraField = {
  name: string;
  label: string;
  placeholder?: string;
  /** Valor con el que arranca el campo (p. ej. el modelo de la ficha) */
  defaultValue?: string;
  type?: "text" | "number" | "tel" | "date";
  /** Si hay opciones, el campo es un desplegable */
  options?: string[];
  required?: boolean;
  /** ancho completo en la rejilla */
  full?: boolean;
};

/**
 * Formulario de contacto reutilizable. `type` dice qué pide el lead; `vehicleId` lo enlaza al coche.
 * `extraFields` se guardan en la columna `extra` del lead (p. ej. modelo deseado, presupuesto).
 * Envía a /api/lead, que guarda en Supabase, manda el email y crea el contacto en HubSpot.
 */
export function LeadForm({
  type,
  vehicleId,
  defaultMessage = "",
  messagePlaceholder,
  extraFields = [],
  compact = false,
  submitLabel,
  okTitle,
  okText,
}: {
  type: "vehicle" | "import" | "sell" | "contact";
  vehicleId?: string;
  defaultMessage?: string;
  messagePlaceholder?: string;
  extraFields?: ExtraField[];
  compact?: boolean;
  /** Textos propios del botón y de la confirmación (p. ej. «Pedir cita») */
  submitLabel?: string;
  okTitle?: string;
  okText?: string;
}) {
  const t = useTranslations("leadForm");
  const locale = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const okRef = useRef<HTMLDivElement>(null);
  // Al enviar, el formulario desaparece: llevamos el foco al mensaje de confirmación
  useEffect(() => {
    if (status === "ok") okRef.current?.focus();
  }, [status]);
  const [errorCode, setErrorCode] = useState<"invalid" | "server" | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    // Honeypot: si el campo oculto viene relleno, es un bot
    if (data.website) return;
    const extra: Record<string, string> = {};
    for (const f of extraFields) {
      if (data[f.name]) extra[f.label] = data[f.name];
      delete data[f.name];
    }
    setStatus("sending");
    setErrorCode(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type, vehicleId, locale, extra, attribution: readAttribution() }),
      });
      if (!res.ok) {
        // El detalle técnico se queda en el servidor; al usuario solo le decimos qué hacer
        setStatus("error");
        setErrorCode(res.status === 400 ? "invalid" : "server");
        track("form_error", { form_id: `lead_${type}`, error_type: res.status === 400 ? "invalid" : "server" });
        return;
      }
      // Conversión: solo cuando el servidor confirma que el lead está guardado. Sin datos personales.
      const saved = (await res.json().catch(() => null)) as { id?: string } | null;
      track("generate_lead", {
        lead_type: type,
        form_id: `lead_${type}`,
        lead_id: saved?.id,
        locale,
        page_path: window.location.pathname,
      });
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("error");
      setErrorCode("server");
    }
  }

  if (status === "ok") {
    return (
      <div ref={okRef} tabIndex={-1} role="status" className="rounded-card border border-accent/40 bg-bg-elev p-6 outline-none">
        <p className="font-display text-2xl">{okTitle ?? t("okTitle")}</p>
        <p className="mt-2 text-sm text-fg-muted">{okText ?? t("okText")}</p>
      </div>
    );
  }

  const field = "w-full rounded-sm border border-line-input bg-bg px-4 py-3 text-sm outline-none transition-colors placeholder:text-fg-faint focus:border-accent";
  const labelBox = "grid gap-1.5";
  const labelText = "text-xs text-fg-muted";
  const cols = compact ? "" : "sm:grid-cols-2";
  // Fecha local de hoy (AAAA-MM-DD) para no dejar pedir cita en el pasado
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className={`grid gap-3 ${cols}`}>
        <label className={labelBox}>
          <span className={labelText}>{t("name")} <span aria-hidden="true">*</span></span>
          <input name="name" required minLength={2} autoComplete="name" className={field} />
        </label>
        <label className={labelBox}>
          <span className={labelText}>{t("phone")} <span aria-hidden="true">*</span></span>
          <input name="phone" required minLength={6} type="tel" inputMode="tel" pattern="[0-9+ ()\-]{6,}" autoComplete="tel" className={field} />
        </label>
      </div>
      <label className={labelBox}>
        <span className={labelText}>{t("email")}</span>
        <input name="email" type="email" autoComplete="email" className={field} />
      </label>
      {extraFields.length > 0 && (
        <div className={`grid items-end gap-3 ${cols}`}>
          {extraFields.map((f) =>
            f.options || f.type === "date" ? (
              // Desplegables y fechas no enseñan placeholder: llevan la etiqueta visible encima
              <label key={f.name} className={`${labelBox} ${f.full ? "sm:col-span-2" : ""}`}>
                <span className={labelText}>{f.label}</span>
                {f.options ? (
                  <select name={f.name} required={f.required} defaultValue="" className={`${field} [color-scheme:dark]`}>
                    <option value="">{t("choose")}</option>
                    {f.options.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                ) : (
                  <input name={f.name} type="date" min={today} suppressHydrationWarning required={f.required} className={`${field} [color-scheme:dark]`} />
                )}
              </label>
            ) : (
              <label key={f.name} className={`${labelBox} ${f.full ? "sm:col-span-2" : ""}`}>
                <span className={labelText}>{f.label}</span>
                <input
                  name={f.name}
                  type={f.type ?? "text"}
                  required={f.required}
                  placeholder={f.placeholder}
                  defaultValue={f.defaultValue}
                  className={field}
                />
              </label>
            ),
          )}
        </div>
      )}
      <label className={labelBox}>
        <span className={labelText}>{t("message")}</span>
        <textarea
          name="message"
          rows={compact ? 3 : 4}
          defaultValue={defaultMessage}
          placeholder={messagePlaceholder}
          className={field}
        />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex items-start gap-3 py-1 text-xs text-fg-muted">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-accent" />
        <span>
          {t.rich("consent", {
            link: (chunks) => (
              <Link href="/legal/privacidad" target="_blank" className="underline underline-offset-2 hover:text-fg">
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="btn btn-primary disabled:opacity-60"
      >
        {status === "sending" ? t("sending") : (submitLabel ?? t("send"))}
      </button>
      <p role="alert" aria-live="assertive" className="text-sm text-red-300 empty:hidden">
        {status === "error" && (
          <>
            {errorCode === "invalid" ? t("errorInvalid") : t("errorText")}{" "}
            <a href={whatsappLink(t("errorWhatsapp"))} target="_blank" rel="noopener" className="underline underline-offset-2">
              WhatsApp
            </a>
          </>
        )}
      </p>
    </form>
  );
}
