/** Datos fijos del negocio. Lo que falte se rellena cuando Carlos lo pase. */
export const site = {
  name: "Tot Auto",
  legalEntity: "GUIXASGILS SL", // CIF B25697186, domicilio en Av. Raval del Carme 79 (Tàrrega)
  vatId: "ESB25697186", // el CIF ya es público en el aviso legal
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
  // Perfil de Wallapop donde también se publican los coches en stock
  wallapop: "https://es.wallapop.com/user/carlosm-483708023",
  gaId: "G-XNEZEZPD5L",
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
