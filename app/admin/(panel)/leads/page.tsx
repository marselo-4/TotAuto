import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Constants } from "@/lib/supabase/database.types";
import { LEAD_TYPE_LABEL } from "@/lib/leads";
import { LeadControls, type Assignee } from "@/components/admin/lead-controls";
import { LeadFilters } from "@/components/admin/lead-filters";

type Params = { estado?: string; asignado?: string; tipo?: string; q?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Usuarios a los que asignar. Si un perfil no tiene nombre se muestra la parte local de su email. */
async function listAssignees(supabase: Awaited<ReturnType<typeof createClient>>): Promise<Assignee[]> {
  // RLS solo deja ver el propio perfil a quien no es admin: los nombres del equipo se leen en el servidor
  const db = process.env.SUPABASE_SECRET_KEY ? createAdminClient() : supabase;
  const { data: profiles, error } = await db.from("profiles").select("id, full_name").eq("team", true).order("created_at");
  if (error) throw new Error(error.message);
  const emails = new Map<string, string>();
  if (profiles.some((p) => !p.full_name) && process.env.SUPABASE_SECRET_KEY) {
    const { data } = await createAdminClient().auth.admin.listUsers();
    for (const u of data?.users ?? []) if (u.email) emails.set(u.id, u.email.split("@")[0]);
  }
  return profiles.map((p) => ({ id: p.id, name: p.full_name || emails.get(p.id) || `Usuario ${p.id.slice(0, 4)}` }));
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const estado = Constants.public.Enums.lead_status.find((v) => v === params.estado);
  const tipo = Constants.public.Enums.lead_type.find((v) => v === params.tipo);
  const asignado = params.asignado === "ninguno" || UUID.test(params.asignado ?? "") ? params.asignado! : "";
  // Fuera los caracteres con significado en los filtros de PostgREST
  const q = String(params.q ?? "").replace(/[,()"\\%*]/g, " ").trim().slice(0, 80);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle() : { data: null };
  const isAdmin = profile?.role === "admin";

  let query = supabase
    .from("leads")
    .select("*, vehicles(make, model, version, slug)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (estado) query = query.eq("status", estado);
  if (tipo) query = query.eq("type", tipo);
  if (asignado === "ninguno") query = query.is("assigned_to", null);
  else if (asignado) query = query.eq("assigned_to", asignado);
  if (q) query = query.or(["name", "phone", "email", "message"].map((c) => `${c}.ilike."%${q}%"`).join(","));

  const [{ data, error }, { data: all }, assignees] = await Promise.all([
    query,
    supabase.from("leads").select("status"),
    listAssignees(supabase),
  ]);
  if (error) throw new Error(error.message);
  const leads = data ?? [];
  const counts = (all ?? []).reduce<Record<string, number>>((acc, l) => ((acc[l.status] = (acc[l.status] ?? 0) + 1), acc), {});
  const filtered = Boolean(estado || tipo || asignado || q);

  return (
    <>
      <div className="mb-6">
        <h1 className="display text-4xl">Leads</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Mensajes recibidos desde la web. {filtered ? `${leads.length} con estos filtros.` : "Los últimos 200."}
        </p>
      </div>
      <LeadFilters values={{ estado: estado ?? "", asignado, tipo: tipo ?? "", q }} counts={counts} assignees={assignees} />
      {leads.length === 0 ? (
        <p className="text-fg-muted">
          {filtered ? "Ningún lead coincide con estos filtros." : "Todavía no ha llegado ningún mensaje."}
        </p>
      ) : (
        <ul className="grid gap-3">
          {leads.map((l) => {
            const v = l.vehicles as { make: string; model: string; version: string | null; slug: string } | null;
            const extra = l.extra && typeof l.extra === "object" && !Array.isArray(l.extra) ? (l.extra as Record<string, unknown>) : null;
            return (
              <li key={l.id} className="rounded-card border border-line bg-bg-elev p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">
                    <span className="mr-2 rounded-full bg-bg px-2 py-0.5 text-[10px] uppercase tracking-wider text-fg-muted">{LEAD_TYPE_LABEL[l.type]}</span>
                    {l.name}
                    {v && (
                      <span className="text-fg-muted">
                        {" "}· <Link href={`/stock/${v.slug}`} className="hover:text-accent">{v.make} {v.model}{v.version ? ` ${v.version}` : ""}</Link>
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-fg-faint">
                    {new Date(l.created_at).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })} · {l.locale.toUpperCase()}
                    {l.sent_to_hubspot && " · HubSpot"}
                  </p>
                </div>
                <p className="mt-2 text-sm">
                  {l.phone && <a href={`tel:${l.phone}`} className="mr-4 hover:text-accent">{l.phone}</a>}
                  {l.email && <a href={`mailto:${l.email}`} className="hover:text-accent">{l.email}</a>}
                </p>
                {extra && Object.keys(extra).length > 0 && (
                  <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-fg-muted">
                    {Object.entries(extra).map(([k, val]) => (
                      <div key={k}><dt className="inline text-fg-faint">{k}: </dt><dd className="inline">{String(val)}</dd></div>
                    ))}
                  </dl>
                )}
                {l.message && <p className="mt-3 whitespace-pre-line text-sm text-fg-muted">{l.message}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                  <LeadControls id={l.id} status={l.status} assignedTo={l.assigned_to} assignees={isAdmin ? assignees : undefined} canEdit={isAdmin || l.assigned_to === user?.id} />
                  {!isAdmin && (
                    <span className="text-xs text-fg-muted">
                      {l.assigned_to ? `Asignado a ${assignees.find((a) => a.id === l.assigned_to)?.name ?? "otro usuario"}` : "Sin asignar"}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
