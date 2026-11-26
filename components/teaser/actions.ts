"use server";

import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { getLocale, getTranslations } from "next-intl/server";
import { site } from "@/lib/site";

const Schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().trim().max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  consent: z.literal("on"),
});

export type WaitlistState = { status: "idle" | "ok" | "error"; message?: string };

/**
 * Alta en la lista de espera. Inserta con la clave publicable: la tabla `waitlist` solo
 * permite insertar al rol anónimo (RLS), nunca leer. El email es único (índice sin mayúsculas).
 */
export async function joinWaitlist(_prev: WaitlistState, formData: FormData): Promise<WaitlistState> {
  const t = await getTranslations("waitlist");
  const locale = await getLocale();

  // Honeypot: si el campo oculto viene relleno, es un bot. Fingimos éxito y no guardamos nada.
  if (formData.get("website")) return { status: "ok" };

  const parsed = Schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { status: "error", message: t("errorInvalid") };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { status: "error", message: t("errorServer") };

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { name, email, phone } = parsed.data;
  const { error } = await supabase
    .from("waitlist")
    .insert({ name, email: email.toLowerCase(), phone: phone || null, locale: locale === "ca" ? "ca" : "es" });

  if (error) {
    if (error.code === "23505") return { status: "ok", message: t("already") };
    console.error("[waitlist]", error.message);
    return { status: "error", message: t("errorServer") };
  }

  await notifyNewSignup({ name, email: email.toLowerCase(), phone: phone || null, locale });
  return { status: "ok" };
}

/**
 * Aviso interno por email de cada alta nueva (Resend). Opcional: sin RESEND_API_KEY no hace
 * nada. Si falla, el alta ya está guardada y el usuario ve éxito igualmente.
 */
async function notifyNewSignup(s: { name: string; email: string; phone: string | null; locale: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.LEADS_FROM ?? "Tot Auto <onboarding@resend.dev>",
      to: process.env.LEADS_TO ?? site.email,
      replyTo: s.email,
      subject: `[Lista de espera] ${s.name}`,
      text: [
        "Nueva alta en la lista de espera de totauto.net",
        "",
        `Nombre: ${s.name}`,
        `Email: ${s.email}`,
        `Teléfono: ${s.phone ?? "(no lo ha dejado)"}`,
        `Idioma: ${s.locale === "ca" ? "catalán" : "castellano"}`,
      ].join("\n"),
    });
    if (error) console.error("[waitlist email]", error.message);
  } catch (err) {
    console.error("[waitlist email]", err);
  }
}
