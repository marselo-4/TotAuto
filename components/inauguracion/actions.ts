"use server";

import { z } from "zod";
import { getLocale, getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { site } from "@/lib/site";

const Schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().trim().max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  car: z.string().trim().max(120).optional().or(z.literal("")),
  consent: z.literal("on"),
});

export type SignupState = {
  status: "idle" | "ok" | "error";
  message?: string;
  /** Altas en la tabla tras apuntarse, para refrescar el contador sin recargar */
  count?: number;
};

/**
 * Alta en la lista de la inauguración. Inserta con la clave publicable: la tabla `waitlist` solo
 * deja insertar al rol anónimo (RLS), nunca leer. El email es único (índice sin mayúsculas).
 */
export async function joinInauguration(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const t = await getTranslations("pages.inauguration.signup");
  const locale = await getLocale();

  // Honeypot: si el campo oculto viene relleno, es un bot. Fingimos éxito y no guardamos nada.
  if (formData.get("website")) return { status: "ok" };

  const parsed = Schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { status: "error", message: t("errorInvalid") };

  const supabase = await createClient();
  const { name, phone, car } = parsed.data;
  const email = parsed.data.email.toLowerCase();
  const { error } = await supabase.from("waitlist").insert({
    name,
    email,
    phone: phone || null,
    car: car || null,
    locale: locale === "ca" ? "ca" : "es",
    source: "inauguracion",
  });

  if (error) {
    if (error.code === "23505") return { status: "ok", message: t("already") };
    console.error("[inauguracion]", error.message);
    return { status: "error", message: t("errorServer") };
  }

  await notifyNewSignup({ name, email, phone: phone || null, car: car || null, locale });
  const { data: count } = await supabase.rpc("waitlist_count");
  return { status: "ok", count: count ?? undefined };
}

/**
 * Aviso interno por email de cada alta (Resend). Opcional: sin RESEND_API_KEY no hace nada.
 * Si falla, el alta ya está guardada y el usuario ve éxito igualmente.
 */
async function notifyNewSignup(s: { name: string; email: string; phone: string | null; car: string | null; locale: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.LEADS_FROM ?? "Tot Auto <onboarding@resend.dev>",
      to: process.env.LEADS_TO ?? site.email,
      replyTo: s.email,
      subject: `[Inauguración] ${s.name}`,
      text: [
        "Nueva alta en la lista de la inauguración",
        "",
        `Nombre: ${s.name}`,
        `Email: ${s.email}`,
        `Teléfono: ${s.phone ?? "(no lo ha dejado)"}`,
        `Coche: ${s.car ?? "(no ha dicho)"}`,
        `Idioma: ${s.locale === "ca" ? "catalán" : "castellano"}`,
      ].join("\n"),
    });
    if (error) console.error("[inauguracion email]", error.message);
  } catch (err) {
    console.error("[inauguracion email]", err);
  }
}
