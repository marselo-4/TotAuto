import { createClient } from "@/lib/supabase/server";

/** Altas en la tabla `waitlist` (solo el número). Si la base de datos no responde, cuenta solo la base. */
export async function tableSignups(): Promise<number> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("waitlist_count");
    if (error) throw error;
    return data ?? 0;
  } catch (err) {
    console.error("[inauguracion] waitlist_count", err);
    return 0;
  }
}
