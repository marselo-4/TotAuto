/**
 * Carta de modelos: los coches que más se piden de importación, con un precio cerrado orientativo.
 *
 * Los importes son precios finales al cliente (coche entregado en Tàrrega, matriculado), calculados a mano
 * con los anuncios alemanes que ImportRadar ya tenía guardados: el 10 % más barato de las unidades de 2020–2023
 * con hasta 150.000 km y sin accidentes, redondeado a 500 €. Es un «desde» de verdad (unidades con más
 * kilómetros y equipamiento básico), no un precio medio. Aquí solo va la cifra final:
 * nunca el precio de origen ni el desglose de costes (ver docs/importradar-bajo-pedido.md).
 *
 * `extras`: porcentaje de anuncios alemanes del modelo que lo llevan. `colors`: los más frecuentes, en orden.
 * Para actualizar, repetir el cálculo y cambiar `CARTA_UPDATED`.
 */

export const CARTA_UPDATED = "2026-12-01";
export const CARTA_YEARS = { from: 2020, to: 2023 } as const;
export const CARTA_KM = { to: 150000 } as const;

export type CartaExtra =
  | "crucero_adaptativo"
  | "faros_matrix"
  | "camara"
  | "techo_panoramico"
  | "head_up"
  | "linea_deportiva"
  | "enganche"
  | "suspension_adaptativa"
  | "sonido_premium";

export type CartaColor = "black" | "grey" | "white" | "blue" | "silver";

export type CartaVersion = {
  /** Denominaciones comerciales; no se traducen */
  label: string;
  /** Potencia del tramo en CV (min incluido, max excluido); sin max = «más de» */
  cv: { min?: number; max?: number };
  fromEur: number;
};

export type CartaModel = {
  make: string;
  makeSlug: string;
  model: string;
  slug: string;
  /** Anuncios alemanes en los que se basan extras y colores */
  sample: number;
  versions: CartaVersion[];
  extras: Array<[CartaExtra, number]>;
  colors: CartaColor[];
};

const BMW = { make: "BMW", makeSlug: "bmw" };
const AUDI = { make: "Audi", makeSlug: "audi" };
const MB = { make: "Mercedes-Benz", makeSlug: "mercedes-benz" };
const VW = { make: "Volkswagen", makeSlug: "volkswagen" };
const PORSCHE = { make: "Porsche", makeSlug: "porsche" };

export const CARTA: CartaModel[] = [
  {
    ...BMW,
    model: "Serie 3",
    slug: "serie-3",
    sample: 2142,
    versions: [
      { label: "318i · 318d", cv: { max: 163 }, fromEur: 24500 },
      { label: "320i · 320d · 320e", cv: { min: 163, max: 224 }, fromEur: 29500 },
      { label: "330i · 330e · 330d", cv: { min: 224, max: 306 }, fromEur: 33500 },
      { label: "M340i · M340d", cv: { min: 306 }, fromEur: 51000 },
    ],
    extras: [["head_up", 62], ["crucero_adaptativo", 52], ["camara", 49], ["linea_deportiva", 46], ["faros_matrix", 43]],
    colors: ["grey", "black", "white"],
  },
  {
    ...BMW,
    model: "Serie 1",
    slug: "serie-1",
    sample: 231,
    versions: [
      { label: "116i · 118i · 116d · 118d", cv: { max: 163 }, fromEur: 21500 },
      { label: "M135i xDrive", cv: { min: 306 }, fromEur: 34000 },
    ],
    extras: [["head_up", 52], ["camara", 38], ["crucero_adaptativo", 37], ["faros_matrix", 30], ["sonido_premium", 26]],
    colors: ["black", "grey", "white"],
  },
  {
    ...BMW,
    model: "Serie 5",
    slug: "serie-5",
    sample: 155,
    versions: [
      { label: "520i · 520d", cv: { min: 163, max: 224 }, fromEur: 31000 },
      { label: "530i · 530e · 530d", cv: { min: 224, max: 306 }, fromEur: 33500 },
      { label: "540i · 545e · M550i", cv: { min: 306 }, fromEur: 42000 },
    ],
    extras: [["crucero_adaptativo", 70], ["head_up", 70], ["linea_deportiva", 66], ["camara", 64], ["enganche", 55]],
    colors: ["black", "grey"],
  },
  {
    ...BMW,
    model: "X1",
    slug: "x1",
    sample: 72,
    versions: [
      { label: "sDrive18i · sDrive18d", cv: { max: 163 }, fromEur: 24500 },
      { label: "xDrive25e · xDrive20d", cv: { min: 163, max: 224 }, fromEur: 27000 },
    ],
    extras: [["camara", 60], ["linea_deportiva", 41], ["head_up", 41], ["crucero_adaptativo", 36], ["faros_matrix", 34]],
    colors: ["black", "white", "grey"],
  },
  {
    ...BMW,
    model: "X3",
    slug: "x3",
    sample: 177,
    versions: [
      { label: "xDrive20i · xDrive20d", cv: { min: 163, max: 224 }, fromEur: 34500 },
      { label: "M40i · M40d · X3 M", cv: { min: 306 }, fromEur: 56000 },
    ],
    extras: [["head_up", 75], ["techo_panoramico", 67], ["camara", 59], ["faros_matrix", 58], ["enganche", 53]],
    colors: ["black", "grey", "white"],
  },
  {
    ...BMW,
    model: "X5",
    slug: "x5",
    sample: 199,
    versions: [{ label: "xDrive45e · xDrive40d · xDrive40i", cv: { min: 224 }, fromEur: 48500 }],
    extras: [["suspension_adaptativa", 84], ["crucero_adaptativo", 68], ["head_up", 66], ["techo_panoramico", 61], ["camara", 57]],
    colors: ["black", "grey", "white"],
  },
  {
    ...AUDI,
    model: "A3",
    slug: "a3",
    sample: 2363,
    versions: [
      { label: "30 · 35 TFSI y TDI", cv: { max: 163 }, fromEur: 24500 },
      { label: "40 TFSI e", cv: { min: 163, max: 224 }, fromEur: 25000 },
      { label: "45 TFSI e", cv: { min: 224, max: 306 }, fromEur: 31500 },
      { label: "S3 · RS 3", cv: { min: 306 }, fromEur: 41000 },
    ],
    extras: [["crucero_adaptativo", 69], ["faros_matrix", 44], ["camara", 43], ["techo_panoramico", 33], ["head_up", 30]],
    colors: ["black", "grey"],
  },
  {
    ...AUDI,
    model: "A4",
    slug: "a4",
    sample: 160,
    versions: [
      { label: "35 TFSI · 35 TDI", cv: { max: 163 }, fromEur: 25000 },
      { label: "40 TFSI · 40 TDI", cv: { min: 163, max: 224 }, fromEur: 27500 },
      { label: "45 TFSI · 50 TDI", cv: { min: 224, max: 306 }, fromEur: 35500 },
    ],
    extras: [["crucero_adaptativo", 49], ["enganche", 43], ["camara", 43], ["linea_deportiva", 42], ["faros_matrix", 23]],
    colors: ["black", "grey"],
  },
  {
    ...AUDI,
    model: "Q3",
    slug: "q3",
    // Los anuncios alemanes guardados son todos RS Q3: extras y colores salen de ellos, y el «desde» del
    // 35 TFSI/TDI es una estimación a partir de los anuncios españoles (sin muestra alemana).
    sample: 292,
    versions: [
      { label: "35 TFSI · 35 TDI", cv: { max: 163 }, fromEur: 29500 },
      { label: "RS Q3", cv: { min: 306 }, fromEur: 52000 },
    ],
    extras: [["crucero_adaptativo", 75], ["techo_panoramico", 64], ["enganche", 56], ["faros_matrix", 53], ["camara", 50]],
    colors: ["grey", "black", "white"],
  },
  {
    ...MB,
    model: "Clase A",
    slug: "clase-a",
    sample: 634,
    versions: [
      { label: "A 180 · A 200 · A 250 e", cv: { max: 224 }, fromEur: 24500 },
      { label: "AMG A 35 · AMG A 45", cv: { min: 306 }, fromEur: 38500 },
    ],
    extras: [["linea_deportiva", 95], ["techo_panoramico", 65], ["camara", 62], ["faros_matrix", 52], ["crucero_adaptativo", 45]],
    colors: ["black", "grey", "white"],
  },
  {
    ...MB,
    model: "Clase C",
    slug: "clase-c",
    sample: 482,
    versions: [
      { label: "C 200 · C 220 d", cv: { min: 163, max: 224 }, fromEur: 29500 },
      { label: "AMG C 43 · AMG C 63", cv: { min: 306 }, fromEur: 50500 },
    ],
    extras: [["linea_deportiva", 90], ["crucero_adaptativo", 72], ["techo_panoramico", 69], ["faros_matrix", 62], ["camara", 46]],
    colors: ["black", "grey", "white"],
  },
  {
    ...MB,
    model: "CLA",
    slug: "cla",
    sample: 231,
    versions: [
      { label: "CLA 180 · CLA 200 · CLA 250 e", cv: { max: 224 }, fromEur: 28000 },
      { label: "AMG CLA 35 · AMG CLA 45", cv: { min: 306 }, fromEur: 45000 },
    ],
    extras: [["linea_deportiva", 90], ["techo_panoramico", 71], ["faros_matrix", 54], ["crucero_adaptativo", 46], ["camara", 45]],
    colors: ["grey", "black", "white"],
  },
  {
    ...MB,
    model: "GLA",
    slug: "gla",
    sample: 365,
    versions: [
      { label: "GLA 200 · GLA 200 d · GLA 250 e", cv: { min: 163, max: 224 }, fromEur: 31000 },
      { label: "GLA 250 4MATIC", cv: { min: 224, max: 306 }, fromEur: 35000 },
      { label: "AMG GLA 35 · AMG GLA 45", cv: { min: 306 }, fromEur: 37500 },
    ],
    extras: [["linea_deportiva", 85], ["techo_panoramico", 73], ["camara", 70], ["crucero_adaptativo", 53], ["enganche", 47]],
    colors: ["black", "grey", "white"],
  },
  {
    ...MB,
    model: "GLC",
    slug: "glc",
    sample: 1694,
    versions: [
      { label: "GLC 200 · GLC 220 d", cv: { min: 163, max: 224 }, fromEur: 38500 },
      { label: "GLC 300 · GLC 300 d · GLC 300 de", cv: { min: 224, max: 306 }, fromEur: 44000 },
      { label: "AMG GLC 43 · AMG GLC 63", cv: { min: 306 }, fromEur: 44000 },
    ],
    extras: [["linea_deportiva", 74], ["camara", 71], ["enganche", 69], ["techo_panoramico", 58], ["crucero_adaptativo", 58]],
    colors: ["black", "grey"],
  },
  {
    ...MB,
    model: "GLE",
    slug: "gle",
    sample: 406,
    versions: [
      { label: "GLE 350 de · GLE 350 e", cv: { min: 163, max: 224 }, fromEur: 57500 },
      { label: "GLE 400 d · GLE 450 · AMG GLE 53", cv: { min: 306 }, fromEur: 59000 },
    ],
    extras: [["linea_deportiva", 88], ["techo_panoramico", 83], ["crucero_adaptativo", 80], ["enganche", 71], ["suspension_adaptativa", 70]],
    colors: ["black", "white", "grey"],
  },
  {
    ...VW,
    model: "Golf",
    slug: "golf",
    sample: 3025,
    versions: [
      { label: "1.0 TSI · 1.5 TSI · 2.0 TDI", cv: { max: 163 }, fromEur: 20500 },
      { label: "GTI · GTD · GTE", cv: { min: 224, max: 306 }, fromEur: 32000 },
      { label: "R · GTI Clubsport", cv: { min: 300 }, fromEur: 37500 },
    ],
    extras: [["crucero_adaptativo", 84], ["faros_matrix", 41], ["camara", 39], ["techo_panoramico", 34], ["head_up", 29]],
    colors: ["grey", "black", "white"],
  },
  {
    ...VW,
    model: "T-Roc",
    slug: "t-roc",
    sample: 244,
    versions: [
      { label: "1.0 TSI · 1.5 TSI · 2.0 TDI", cv: { max: 163 }, fromEur: 19500 },
      { label: "T-Roc R", cv: { min: 300 }, fromEur: 32000 },
    ],
    extras: [["crucero_adaptativo", 94], ["camara", 62], ["faros_matrix", 52], ["enganche", 46], ["techo_panoramico", 42]],
    colors: ["white", "grey", "black"],
  },
  {
    ...PORSCHE,
    model: "Macan",
    slug: "macan",
    sample: 1312,
    versions: [
      { label: "Macan · Macan T", cv: { min: 224, max: 306 }, fromEur: 53000 },
      { label: "Macan S · Macan GTS", cv: { min: 306 }, fromEur: 60000 },
    ],
    extras: [["techo_panoramico", 79], ["suspension_adaptativa", 73], ["crucero_adaptativo", 67], ["camara", 56], ["enganche", 44]],
    colors: ["black", "grey"],
  },
  {
    ...PORSCHE,
    model: "Cayenne",
    slug: "cayenne",
    sample: 361,
    versions: [{ label: "Cayenne · E-Hybrid · Cayenne S", cv: { min: 306 }, fromEur: 66500 }],
    extras: [["suspension_adaptativa", 85], ["techo_panoramico", 79], ["crucero_adaptativo", 71], ["head_up", 59], ["enganche", 57]],
    colors: ["black", "grey", "white"],
  },
];

export const cartaPath = (m: Pick<CartaModel, "makeSlug" | "slug">) => `/importacion/${m.makeSlug}/${m.slug}`;
export const cartaName = (m: Pick<CartaModel, "make" | "model">) => `${m.make} ${m.model}`;
/** Clave de los textos del modelo en `messages` (pages.models.items.<clave>) */
export const cartaKey = (m: Pick<CartaModel, "makeSlug" | "slug">) => `${m.makeSlug}-${m.slug}`;
export const cartaFrom = (m: CartaModel) => Math.min(...m.versions.map((v) => v.fromEur));

export function getCartaModel(makeSlug: string, slug: string) {
  return CARTA.find((m) => m.makeSlug === makeSlug && m.slug === slug);
}
