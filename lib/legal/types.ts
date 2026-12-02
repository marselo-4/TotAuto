export type LegalSection = { heading?: string; paragraphs: string[]; list?: string[] };
export type LegalDoc = { title: string; updated: string; intro?: string; sections: LegalSection[] };

/** Datos del responsable. Los marcadores entre corchetes se sustituyen cuando Carlos pase los datos de GUIXASGILS SL. */
export const RESPONSIBLE = {
  name: "GUIXASGILS SL",
  cif: "B25697186",
  address: "Av. Raval del Carme 79, 25300 Tàrrega (Lleida)",
  registry: "Registro Mercantil de Lleida, tomo 1212, folio 27, hoja L-24174, inscripción 1.ª",
  email: "info@totauto.net",
  phone: "+34 746 084 202",
  site: "totauto.net",
  brand: "Tot Auto",
  showroom: "Av. Raval del Carme 79, 25300 Tàrrega (Lleida)",
};
