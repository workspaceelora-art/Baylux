"use client";
import { useEffect, useRef, useState } from "react";
import { refreshCart } from "@/app/actions";
import { useCart } from "./CartProvider";

/** Re-reads price, stock and availability of every cart line from the database. */
export function useCartSync() {
  const { items, ready, replace } = useCart();
  const [adjusted, setAdjusted] = useState<"none" | "stock" | "removed">("none");
  const [syncing, setSyncing] = useState(true);
  const done = useRef(false);

  useEffect(() => {
    if (!ready || done.current) return;
    done.current = true;
    if (!items.length) {
      setSyncing(false);
      return;
    }
    refreshCart(items.map((i) => i.productId))
      .then((fresh) => {
        const map = new Map(fresh.map((p) => [p.id, p]));
        let change: "none" | "stock" | "removed" = "none";
        const next = items.flatMap((i) => {
          const p = map.get(i.productId);
          if (!p || p.stock <= 0) {
            change = "removed";
            return [];
          }
          const quantity = Math.min(i.quantity, p.stock, 20);
          if (quantity !== i.quantity && change === "none") change = "stock";
          return [{ ...i, price: p.price, stock: p.stock, name: p.name, slug: p.slug, image: p.images[0] ?? i.image, quantity }];
        });
        replace(next);
        setAdjusted(change);
      })
      .catch(() => {})
      .finally(() => setSyncing(false));
  }, [ready, items, replace]);

  return { adjusted, syncing };
}
