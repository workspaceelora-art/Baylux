"use client";
import Link from "next/link";
import { formatPrice, tr } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { ProductImage } from "../product/ProductImage";
import { MinusIcon, PlusIcon } from "../ui/Icons";
import { useCart } from "./CartProvider";
import { useCartSync } from "./useCartSync";

export function CartView({ shippingFee }: { shippingFee: number }) {
  const { t, locale } = useI18n();
  const { items, ready, subtotal, setQuantity, remove } = useCart();
  const { adjusted } = useCartSync();

  if (!ready) return <div className="skeleton h-64" />;
  if (!items.length) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-3xl font-light">{t.cart.empty}</p>
        {adjusted === "removed" && <p className="mt-3 text-sm text-mist-500">{t.cart.unavailable}</p>}
        <Link href="/collections/all" className="btn-outline mt-10">{t.cart.continue}</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-8">
        {adjusted !== "none" && (
          <p className="mb-6 border border-ink px-4 py-3 text-sm" role="status">{adjusted === "removed" ? t.cart.unavailable : t.cart.stockLimited}</p>
        )}
        <ul className="divide-y divide-mist-200 border-y border-mist-200">
          {items.map((i) => (
            <li key={i.key} className="flex gap-5 py-6">
              <Link href={`/product/${i.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-mist-100 md:w-32">
                <ProductImage src={i.image} alt={tr(i.name, locale)} sizes="128px" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link href={`/product/${i.slug}`} className="font-display text-xl md:text-2xl">{tr(i.name, locale)}</Link>
                    <p className="mt-1 text-xs text-mist-500">{[i.colorLabel && tr(i.colorLabel, locale), i.variationLabel && tr(i.variationLabel, locale)].filter(Boolean).join(" · ")}</p>
                    <p className="mt-2 text-sm text-mist-600">{formatPrice(i.price, locale)}</p>
                  </div>
                  <p className="shrink-0">{formatPrice(i.price * i.quantity, locale)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <div className="flex items-center border border-mist-300">
                    <button className="p-3" onClick={() => setQuantity(i.key, i.quantity - 1)} aria-label="-"><MinusIcon size={14} /></button>
                    <span className="w-8 text-center text-sm">{i.quantity}</span>
                    <button className="p-3 disabled:opacity-30" disabled={i.quantity >= Math.min(i.stock, 20)} onClick={() => setQuantity(i.key, i.quantity + 1)} aria-label="+"><PlusIcon size={14} /></button>
                  </div>
                  <button onClick={() => remove(i.key)} className="text-[11px] uppercase tracking-wide2 text-mist-500 underline-offset-4 hover:underline">{t.cart.remove}</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/collections/all" className="mt-8 inline-block text-[11px] uppercase tracking-wide2 underline underline-offset-4">{t.cart.continue}</Link>
      </div>
      <aside className="lg:col-span-4">
        <div className="bg-mist-50 p-8 lg:sticky lg:top-32">
          <dl className="space-y-4 text-sm">
            <div className="flex justify-between"><dt className="text-mist-600">{t.cart.subtotal}</dt><dd>{formatPrice(subtotal, locale)}</dd></div>
            <div className="flex justify-between"><dt className="text-mist-600">{t.cart.shipping}</dt><dd>{shippingFee > 0 ? formatPrice(shippingFee, locale) : t.cart.free}</dd></div>
            <div className="flex justify-between border-t border-mist-300 pt-4 text-base"><dt className="uppercase tracking-wide2 text-[12px]">{t.cart.total}</dt><dd>{formatPrice(subtotal + shippingFee, locale)}</dd></div>
          </dl>
          <Link href="/checkout" className="btn mt-8 w-full">{t.cart.checkout}</Link>
          <p className="mt-4 text-center text-xs text-mist-500">{t.checkout.cod}</p>
        </div>
      </aside>
    </div>
  );
}
