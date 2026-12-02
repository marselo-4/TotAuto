"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/navigation";
import { joinInauguration, type SignupState } from "./actions";
import { useSignups } from "./signups";

const initial: SignupState = { status: "idle" };

/** Formulario de alta: nombre, email y, opcionales, teléfono y coche con el que viene. */
export function SignupForm() {
  const t = useTranslations("pages.inauguration.signup");
  const { setTableCount } = useSignups();
  const reduce = useReducedMotion();
  const [state, action, pending] = useActionState(async (prev: SignupState, formData: FormData) => {
    const next = await joinInauguration(prev, formData);
    // Alta guardada: el contador de la página se pone al día (y salta si cruza otra decena)
    if (next.count != null) setTableCount(next.count);
    return next;
  }, initial);
  const okRef = useRef<HTMLDivElement>(null);
  // Al enviar, el formulario desaparece: el foco va al mensaje de confirmación
  useEffect(() => {
    if (state.status === "ok") okRef.current?.focus();
  }, [state.status]);

  const field =
    "w-full rounded-sm border border-line-input bg-bg px-4 py-3 text-sm outline-none transition-colors placeholder:text-fg-faint focus:border-accent";
  const labelBox = "grid gap-1.5";
  const labelText = "text-xs text-fg-muted";
  const optional = <span className="text-fg-faint"> · {t("optional")}</span>;
  const enter = reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state.status === "ok" ? (
        <motion.div
          key="ok"
          ref={okRef}
          tabIndex={-1}
          role="status"
          {...enter}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-card border border-accent/40 bg-bg p-6 outline-none md:p-8"
        >
          <svg viewBox="0 0 24 24" className="h-9 w-9 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <motion.path
              d="M4 12.5l5 5L20 6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            />
          </svg>
          <p className="mt-4 font-display text-2xl md:text-3xl">{t("okTitle")}</p>
          <p className="mt-2 text-fg-muted">{state.message ?? t("okText")}</p>
        </motion.div>
      ) : (
        <motion.form key="form" action={action} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="grid gap-3">
          <label className={labelBox}>
            <span className={labelText}>{t("name")} <span aria-hidden="true">*</span></span>
            <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={field} />
          </label>
          <label className={labelBox}>
            <span className={labelText}>{t("email")} <span aria-hidden="true">*</span></span>
            <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelBox}>
              <span className={labelText}>{t("phone")}{optional}</span>
              <input name="phone" type="tel" inputMode="tel" maxLength={40} autoComplete="tel" className={field} />
            </label>
            <label className={labelBox}>
              <span className={labelText}>{t("car")}{optional}</span>
              <input name="car" maxLength={120} placeholder={t("carPlaceholder")} className={field} />
            </label>
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <label className="flex items-start gap-3 py-1 text-xs text-fg-muted">
            <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-accent" />
            <span>
              {t.rich("consent", {
                privacy: (chunks) => (
                  <Link href="/legal/privacidad" target="_blank" className="underline underline-offset-2 hover:text-fg">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
          <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
            {pending ? t("sending") : t("submit")}
          </button>
          <p role="alert" aria-live="assertive" className="text-sm text-red-300 empty:hidden">
            {state.status === "error" && state.message}
          </p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
