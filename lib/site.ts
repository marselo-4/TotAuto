/** Datos fijos del negocio. Lo que falte se rellena cuando Carlos lo pase. */
export const site = {
  name: "Tot Auto",
  legalEntity: "GUIXASGILS SL", // CIF B25697186, domicilio en Av. Raval del Carme 79 (Tàrrega)
  phone: "+34 746 084 202",
  // Número de WhatsApp del showroom (formato internacional sin "+")
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "34746084202",
  email: "info@totauto.net",
  address: {
    street: "Av. Raval del Carme, 79",
    postalCode: "25300",
    city: "Tàrrega",
    region: "Lleida",
    country: "ES",
    lat: 41.651,
    lng: 1.143882,
  },
  gaId: "G-NPE0S5B82H",
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
