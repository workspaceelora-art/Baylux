"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Translated } from "@/lib/types";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: Translated;
  image: string | null;
  price: number;
  stock: number;
  colorIndex: number | null;
  colorLabel: Translated | null;
  variationIndex: number | null;
  variationLabel: Translated | null;
  quantity: number;
};

type CartCtx = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "key" | "quantity">, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  replace: (items: CartItem[]) => void;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
};

const STORAGE_KEY = "baylux_cart_v1";
const MAX_QTY = 20;
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed.filter((i) => i && i.productId && i.quantity > 0));
      }
    } catch {
      /* storage unavailable */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items, ready]);

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        setItems(e.newValue ? JSON.parse(e.newValue) : []);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback<CartCtx["add"]>((item, quantity = 1) => {
    const key = `${item.productId}:${item.colorIndex ?? "-"}:${item.variationIndex ?? "-"}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      const limit = Math.min(MAX_QTY, Math.max(item.stock, 0));
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, ...item, quantity: Math.min(limit, i.quantity + quantity) } : i));
      }
      return [...prev, { ...item, key, quantity: Math.min(limit, quantity) }];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: Math.max(0, Math.min(quantity, MAX_QTY, i.stock)) } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);
  const replace = useCallback((next: CartItem[]) => setItems(next), []);

  const value = useMemo<CartCtx>(
    () => ({
      items,
      ready,
      count: items.reduce((s, i) => s + i.quantity, 0),
      subtotal: items.reduce((s, i) => s + i.quantity * i.price, 0),
      add,
      setQuantity,
      remove,
      clear,
      replace,
      drawerOpen,
      setDrawerOpen,
    }),
    [items, ready, add, setQuantity, remove, clear, replace, drawerOpen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
