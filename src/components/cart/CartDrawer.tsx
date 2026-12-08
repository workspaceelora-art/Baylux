"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { formatPrice, tr } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { ProductImage } from "../product/ProductImage";
import { CloseIcon, MinusIcon, PlusIcon } from "../ui/Icons";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const { t, locale } = useI18n();
  const { items, subtotal, setQuantity, remove, drawerOpen, setDrawerOpen } = useCart();
  const pathname = usePathname();

  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setDrawerOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-500 ${drawerOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setDrawerOpen(false)} />
      <aside role="dialog" aria-label={t.cart.title}
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-paper transition-transform duration-500 ease-luxe ${drawerOpen ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"}`}>
        <div className="flex h-[72px] items-center justify-between border-b border-mist-200 px-6">
          <h2 className="text-[11px] uppercase tracking-luxe">{t.cart.title}</h2>
          <button onClick={() => setDrawerOpen(false)} aria-label={t.nav.close} className="-me-2 p-2"><CloseIcon size={22} /></button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
            <p className="font-display text-2xl font-light">{t.cart.empty}</p>
            <Link href="/collections/all" className="btn-outline">{t.cart.continue}</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-mist-100 overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 py-5">
                  <Link href={`/product/${i.slug}`} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-mist-100">
                    <ProductImage src={i.image} alt={tr(i.name, locale)} sizes="80px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <p className="font-display text-lg leading-tight">{tr(i.name, locale)}</p>
                      <p className="shrink-0 text-sm">{formatPrice(i.price * i.quantity, locale)}</p>
                    </div>
                    <p className="mt-1 text-xs text-mist-500">{[i.colorLabel && tr(i.colorLabel, locale), i.variationLabel && tr(i.variationLabel, locale)].filter(Boolean).join(" · ")}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-mist-300">
                        <button className="p-2" onClick={() => setQuantity(i.key, i.quantity - 1)} aria-label="-"><MinusIcon size={14} /></button>
                        <span className="w-7 text-center text-sm">{i.quantity}</span>
                        <button className="p-2 disabled:opacity-30" disabled={i.quantity >= i.stock} onClick={() => setQuantity(i.key, i.quantity + 1)} aria-label="+"><PlusIcon size={14} /></button>
                      </div>
                      <button onClick={() => remove(i.key)} className="text-[11px] uppercase tracking-wide2 text-mist-500 underline-offset-4 hover:underline">{t.cart.remove}</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-mist-200 p-6">
              <div className="mb-5 flex justify-between text-sm"><span className="uppercase tracking-wide2 text-[11px]">{t.cart.subtotal}</span><span>{formatPrice(subtotal, locale)}</span></div>
              <Link href="/checkout" className="btn w-full">{t.cart.checkout}</Link>
              <Link href="/cart" className="mt-3 block text-center text-[11px] uppercase tracking-wide2 text-mist-500 underline-offset-4 hover:underline">{t.cart.title}</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
