"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

/**
 * Monta los hijos directamente en <body>. Para elementos `position: fixed` que viven dentro del
 * template animado: mientras dura su `transform`, el template haría de bloque contenedor y el
 * elemento fijo se colocaría al final de la página en vez de en la ventana.
 */
export function BodyPortal({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? createPortal(children, document.body) : null;
}
