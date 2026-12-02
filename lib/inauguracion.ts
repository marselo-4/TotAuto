/**
 * Inauguración del showroom. Datos puros (importables desde cliente y servidor).
 * `date`: fecha ISO («2027-02-14T18:00:00+01:00») cuando esté cerrada; con null la página dice «por anunciar».
 */
export const inauguration = {
  date: null as string | null,
  /** Apuntados que no están en la tabla `waitlist` (invitados de palabra): se suman al recuento. */
  baseSignups: 20,
} as const;

/**
 * Cifra que se enseña: base + altas de la tabla, redondeada hacia abajo a decenas («+20», «+30», «+40»).
 * Nunca se publica el número exacto.
 */
export function signupsShown(tableCount: number) {
  const total = inauguration.baseSignups + Math.max(0, Math.floor(tableCount) || 0);
  return Math.floor(total / 10) * 10;
}
