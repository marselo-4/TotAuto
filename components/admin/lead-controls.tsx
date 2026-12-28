"use client";

import { useTransition } from "react";
import { assignLead, setLeadStatus } from "@/app/admin/actions";
import { LEAD_STATUS_LABEL, type LeadStatus } from "@/lib/leads";

export type Assignee = { id: string; name: string };

const TONE: Record<LeadStatus, string> = {
  pendiente: "border-accent/60 text-accent",
  en_conversacion: "border-sky-500/50 text-sky-300",
  visita: "border-sky-500/50 text-sky-300",
  pedido: "border-violet-500/50 text-violet-300",
  transporte: "border-violet-500/50 text-violet-300",
  matriculacion: "border-violet-500/50 text-violet-300",
  entregado: "border-emerald-500/50 text-emerald-300",
  descartado: "border-line text-fg-faint",
};

const SELECT = "rounded-full border bg-bg px-3 py-1.5 text-xs outline-none disabled:opacity-60";

/** Estado y responsable de un lead. Sin `assignees` (usuario no admin) no se puede reasignar; sin `canEdit`, solo lectura. */
export function LeadControls({ id, status, assignedTo, assignees, canEdit }: { id: string; status: LeadStatus; assignedTo: string | null; assignees?: Assignee[]; canEdit: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={status}
        disabled={pending || !canEdit}
        onChange={(e) => start(() => setLeadStatus(id, e.target.value as LeadStatus))}
        className={`${SELECT} ${TONE[status]}`}
        aria-label="Estado del lead"
      >
        {Object.entries(LEAD_STATUS_LABEL).map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      {assignees && (
        <select
          value={assignedTo ?? ""}
          disabled={pending}
          onChange={(e) => start(() => assignLead(id, e.target.value || null))}
          className={`${SELECT} border-line ${assignedTo ? "text-fg" : "text-fg-muted"}`}
          aria-label="Asignado a"
        >
          <option value="">Sin asignar</option>
          {assignees.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      )}
    </div>
  );
}
