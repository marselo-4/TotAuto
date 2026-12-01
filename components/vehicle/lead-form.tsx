"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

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
  const [error, setError] = useState<string | null>(null);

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
    setError(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type, vehicleId, locale, extra }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? `HTTP ${res.status}`);
      }
      setStatus("ok");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  if (status === "ok") {
    return (
      <div className="rounded-card border border-accent/40 bg-bg-elev p-6">
        <p className="font-display text-2xl">{okTitle ?? t("okTitle")}</p>
        <p className="mt-2 text-sm text-fg-muted">{okText ?? t("okText")}</p>
      </div>
    );
  }

  const field = "w-full rounded-md border border-line bg-bg px-4 py-3 text-sm outline-none transition-colors placeholder:text-fg-faint focus:border-accent";
  const cols = compact ? "" : "sm:grid-cols-2";
  // Fecha local de hoy (AAAA-MM-DD) para no dejar pedir cita en el pasado
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className={`grid gap-3 ${cols}`}>
        <input name="name" required autoComplete="name" placeholder={t("name")} aria-label={t("name")} className={field} />
        <input name="phone" required type="tel" autoComplete="tel" placeholder={t("phone")} aria-label={t("phone")} className={field} />
      </div>
      <input name="email" type="email" autoComplete="email" placeholder={t("email")} aria-label={t("email")} className={field} />
      {extraFields.length > 0 && (
        <div className={`grid items-end gap-3 ${cols}`}>
          {extraFields.map((f) =>
            f.options || f.type === "date" ? (
              // Desplegables y fechas no enseñan placeholder: llevan la etiqueta visible encima
              <label key={f.name} className={`grid gap-1.5 ${f.full ? "sm:col-span-2" : ""}`}>
                <span className="text-xs text-fg-muted">{f.label}</span>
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
              <input
                key={f.name}
                name={f.name}
                type={f.type ?? "text"}
                required={f.required}
                placeholder={f.placeholder ?? f.label}
                defaultValue={f.defaultValue}
                aria-label={f.label}
                className={`${field} ${f.full ? "sm:col-span-2" : ""}`}
              />
            ),
          )}
        </div>
      )}
      <textarea
        name="message"
        rows={compact ? 3 : 4}
        defaultValue={defaultMessage}
        placeholder={messagePlaceholder ?? t("message")}
        aria-label={t("message")}
        className={field}
      />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-xs text-fg-muted">
        <input type="checkbox" name="consent" required className="mt-0.5 accent-accent" />
        <span>{t("consent")}</span>
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-sm bg-accent px-6 py-3.5 btn-label text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {status === "sending" ? t("sending") : (submitLabel ?? t("send"))}
      </button>
      {status === "error" && (
        <p role="alert" className="text-sm text-red-300">
          {t("errorText")} {error && <span className="text-fg-faint">({error})</span>}
        </p>
      )}
    </form>
  );
}
