"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice, tr } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/dictionaries";
import type { Product } from "@/lib/types";
import { useCart } from "../cart/CartProvider";
import { CheckIcon, MinusIcon, PlusIcon } from "../ui/Icons";

export function PurchasePanel({ product }: { product: Product }) {
  const { t, locale } = useI18n();
  const { add, setDrawerOpen } = useCart();
  const router = useRouter();
  const [color, setColor] = useState<number | null>(product.colors.length ? 0 : null);
  const [variation, setVariation] = useState<number | null>(product.variations.length ? 0 : null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const maxQty = Math.min(product.stock, 20);

  const addToCart = () => {
    add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? null,
        price: product.price,
        stock: product.stock,
        colorIndex: color,
        colorLabel: color !== null ? product.colors[color].name : null,
        variationIndex: variation,
        variationLabel: variation !== null ? product.variations[variation] : null,
      },
      qty,
    );
  };

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <p className="text-xl">{formatPrice(product.price, locale)}</p>
        {product.compare_at_price && product.compare_at_price > product.price && (
          <p className="text-mist-400 line-through">{formatPrice(product.compare_at_price, locale)}</p>
        )}
      </div>
      <p className={`mt-3 flex items-center gap-2 text-[11px] uppercase tracking-wide2 ${soldOut ? "text-mist-400" : "text-ink"}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${soldOut ? "bg-mist-300" : product.stock <= 3 ? "bg-mist-500" : "bg-ink"}`} />
        {soldOut ? t.product.outOfStock : product.stock <= 3 ? fmt(t.product.lowStock, { n: product.stock }) : t.product.inStock}
      </p>

      {product.colors.length > 0 && (
        <fieldset className="mt-8">
          <legend className="label">{t.product.color} — <span className="normal-case tracking-normal text-ink">{color !== null && tr(product.colors[color].name, locale)}</span></legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((c, i) => (
              <button key={i} type="button" onClick={() => setColor(i)} aria-pressed={color === i} aria-label={tr(c.name, locale)} title={tr(c.name, locale)}
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${color === i ? "border-ink" : "border-transparent hover:border-mist-300"}`}>
                <span className="h-7 w-7 rounded-full border border-mist-300" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {product.variations.length > 0 && (
        <fieldset className="mt-7">
          <legend className="label">{t.product.variation}</legend>
          <div className="flex flex-wrap gap-2">
            {product.variations.map((v, i) => (
              <button key={i} type="button" onClick={() => setVariation(i)} aria-pressed={variation === i}
                className={`border px-4 py-2.5 text-sm transition-colors ${variation === i ? "border-ink bg-ink text-paper" : "border-mist-300 hover:border-ink"}`}>
                {tr(v, locale)}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {!soldOut && (
        <div className="mt-7">
          <span className="label">{t.product.quantity}</span>
          <div className="inline-flex items-center border border-mist-300">
            <button type="button" className="p-3.5 disabled:opacity-30" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} aria-label="-"><MinusIcon size={14} /></button>
            <span className="w-10 text-center">{qty}</span>
            <button type="button" className="p-3.5 disabled:opacity-30" disabled={qty >= maxQty} onClick={() => setQty((q) => q + 1)} aria-label="+"><PlusIcon size={14} /></button>
          </div>
        </div>
      )}

      <div className="mt-9 grid gap-3 sm:grid-cols-2">
        <button className="btn-outline" disabled={soldOut} onClick={() => { addToCart(); setAdded(true); setDrawerOpen(true); setTimeout(() => setAdded(false), 2500); }}>
          {added ? (<><CheckIcon size={16} /> {t.product.added}</>) : t.product.addToCart}
        </button>
        <button className="btn" disabled={soldOut} onClick={() => { addToCart(); router.push("/checkout"); }}>
          {t.product.buyNow}
        </button>
      </div>
    </div>
  );
}
