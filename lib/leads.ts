import type { Enums } from "@/lib/supabase/database.types";

export type LeadStatus = Enums<"lead_status">;
export type LeadType = Enums<"lead_type">;

/** El orden es el del proceso de venta: así salen en los desplegables. */
export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  pendiente: "Pendiente",
  en_conversacion: "En conversación",
  visita: "Visita",
  pedido: "Pedido",
  transporte: "Transporte",
  matriculacion: "Matriculación",
  entregado: "Entregado",
  descartado: "Descartado",
};

export const LEAD_TYPE_LABEL: Record<LeadType, string> = {
  vehicle: "Coche",
  import: "Importación",
  sell: "Vende su coche",
  contact: "Contacto",
};
