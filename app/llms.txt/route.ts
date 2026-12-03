import { getTranslations } from "next-intl/server";
import { localizedUrl } from "@/lib/seo";
import { CARTA, CARTA_UPDATED, CARTA_YEARS, cartaFrom, cartaName, cartaPath } from "@/lib/carta";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/vehicle-format";

export const dynamic = "force-static";

/**
 * Resumen para asistentes de IA (llmstxt.org). Todo sale de los datos del negocio, de la carta y de
 * los textos ya publicados en la web. Sin horarios; solo precio cerrado final.
 */
export async function GET() {
  const [meta, imp] = await Promise.all([
    getTranslations({ locale: "es", namespace: "meta" }),
    getTranslations({ locale: "es", namespace: "pages.import" }),
  ]);
  const es = (path: string) => localizedUrl("es", path);
  const ca = (path: string) => localizedUrl("ca", path);
  const { street, postalCode, city, region } = site.address;

  const models = CARTA.map((m) => `- [${cartaName(m)}](${es(cartaPath(m))}): desde ${formatPrice(cartaFrom(m), "es")}`).join("\n");
  const faq = [1, 2, 4, 5, 8]
    .map((i) => `### ${imp(`faq.items.${i}.q`)}\n${imp(`faq.items.${i}.a`)}`)
    .join("\n\n");

  const body = `# ${site.name}

> ${meta("entityDescription")}

- Dirección: ${street}, ${postalCode} ${city} (${region}), España
- Teléfono y WhatsApp: ${site.phone} · Email: ${site.email}
- Razón social: ${site.legalEntity}
- Idiomas: castellano (${es("/")}) y catalán (${ca("/")})
- Visitas: solo con cita previa (${es("/contacto")})

## Importación a la carta
- Precio cerrado: una única cifra final, acordada por escrito antes de empezar, que incluye coche, transporte, impuestos, ITV y matriculación, entregado en Tàrrega.
- Pago: 20 % de entrada al cerrar el encargo y el resto a la entrega.
- Plazo: primeras propuestas en 48 horas, de dos a tres semanas de transporte y de cuatro a seis semanas en total.
- [Cómo funciona y preguntas frecuentes](${es("/importacion")})

## Carta de modelos
Precio cerrado orientativo «desde», en unidades de ${CARTA_YEARS.from} a ${CARTA_YEARS.to}. Actualizado el ${CARTA_UPDATED}. El definitivo se cierra por escrito sobre la unidad concreta.
${models}

## Stock y otros servicios
- [Coches en venta](${es("/stock")})
- [Vende tu coche](${es("/vende-tu-coche")})
- [Sobre Tot Auto](${es("/nosotros")})
- [Pedir cita y contacto](${es("/contacto")})

## Preguntas frecuentes
${faq}

## Català
- [Inici](${ca("/")})
- [Importació a la carta](${ca("/importacion")})
- [Estoc](${ca("/stock")})
- [Contacte](${ca("/contacto")})
`;

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
