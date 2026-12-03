"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

type Item = { item_id: string; item_name: string; item_brand: string; item_category: string; item_variant?: string };

/** Emite `view_item` (ecommerce de GA4) al ver una ficha. `value` es siempre el precio final publicado. */
export function ViewItem({ value, item }: { value: number | null; item: Item }) {
  const { item_id, item_name, item_brand, item_category, item_variant } = item;
  useEffect(() => {
    track("view_item", {
      currency: "EUR",
      value: value ?? undefined,
      items: [{ item_id, item_name, item_brand, item_category, item_variant }],
    });
  }, [value, item_id, item_name, item_brand, item_category, item_variant]);
  return null;
}
