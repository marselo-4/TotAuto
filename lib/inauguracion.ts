/**
 * Inauguración del showroom. Datos puros (importables desde cliente y servidor).
 * `date`: fecha ISO («2027-02-14T18:00:00+01:00») cuando esté cerrada; con null la página dice «por anunciar».
 */
export const inauguration = {
  date: "2026-12-18T18:00:00+01:00" as string | null,
  /** Apuntados que no están en la tabla `waitlist` (invitados de palabra): se suman al recuento. */
  baseSignups: 30,
  /** Banner temporal en la home que lleva a /inauguracion. Poner a false para retirarlo. */
  homeBanner: true,
  /**
   * Coches invitados (exterior del showroom). No tienen ficha ni datos: solo marca y modelo.
   * Lista cerrada por Tot Auto: no hay sitio para que los asistentes traigan el suyo.
   * Los del interior salen solos del stock publicado.
   */
  guestCars: [
    { make: "Lamborghini", model: "Huracán STO" },
    { make: "Ferrari", model: "F8" },
    { make: "BMW", model: "M3 Competition" },
    { make: "Ferrari", model: "458 Italia" },
<<<<<<< HEAD
    { make: "Porsche", model: "911 GT3 RS Weissach" },
=======
    { make: "Aston Martin", model: "DBX" },
>>>>>>> 4d18431 (Inauguración: fecha 18/12 a las 18h, Aston Martin DBX entre los invitados y lista cerrada)
  ],
  /** Invitados aún por confirmar: salen como huecos «Por confirmar». Lista cerrada: 0. */
  guestCarsPending: 0,
} as const;

/**
 * Cifra que se enseña: base + altas de la tabla, redondeada hacia abajo a decenas («+20», «+30», «+40»).
 * Nunca se publica el número exacto.
 */
export function signupsShown(tableCount: number) {
  const total = inauguration.baseSignups + Math.max(0, Math.floor(tableCount) || 0);
  return Math.floor(total / 10) * 10;
}
