"use client";

import { useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LEAD_STATUS_LABEL, LEAD_TYPE_LABEL } from "@/lib/leads";
import type { Assignee } from "@/components/admin/lead-controls";

export type LeadFilterValues = { estado: string; asignado: string; tipo: string; q: string };

const FIELD = "rounded-full border border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent";

export function LeadFilters({ values, counts, assignees }: { values: LeadFilterValues; counts: Record<string, number>; assignees?: Assignee[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const active = Object.values(values).some(Boolean);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  function apply(patch: Partial<LeadFilterValues>) {
    const params = new URLSearchParams(Object.entries({ ...values, ...patch }).filter(([, v]) => v));
    start(() => router.push(params.size ? `/admin/leads?${params}` : "/admin/leads", { scroll: false }));
  }

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    apply({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
  }

  return (
    <div className={`mb-6 flex flex-wrap items-center gap-2 ${pending ? "opacity-60" : ""}`}>
      <select value={values.estado} onChange={(e) => apply({ estado: e.target.value })} className={FIELD} aria-label="Filtrar por estado">
        <option value="">Todos los estados · {total}</option>
        {Object.entries(LEAD_STATUS_LABEL).map(([v, l]) => (
          <option key={v} value={v}>{l} · {counts[v] ?? 0}</option>
        ))}
      </select>
      {assignees && (
        <select value={values.asignado} onChange={(e) => apply({ asignado: e.target.value })} className={FIELD} aria-label="Filtrar por usuario asignado">
          <option value="">Cualquier usuario</option>
          <option value="ninguno">Sin asignar</option>
          {assignees.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      )}
      <select value={values.tipo} onChange={(e) => apply({ tipo: e.target.value })} className={FIELD} aria-label="Filtrar por tipo">
        <option value="">Todos los tipos</option>
        {Object.entries(LEAD_TYPE_LABEL).map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      <form onSubmit={search} className="flex gap-2">
        {/* key: al limpiar filtros el campo vuelve a vaciarse */}
        <input key={values.q} type="search" name="q" defaultValue={values.q} placeholder="Nombre, teléfono, email…" className={FIELD} aria-label="Buscar" />
        <button type="submit" className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-fg">Buscar</button>
      </form>
      {active && (
        <button type="button" onClick={() => start(() => router.push("/admin/leads"))} className="px-2 text-xs text-fg-muted underline hover:text-fg">
          Quitar filtros
        </button>
      )}
    </div>
  );
}
