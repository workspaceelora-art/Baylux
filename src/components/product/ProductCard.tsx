import Link from "next/link";
import { formatPrice, tr } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, locale, t, priority }: { product: Product; locale: Locale; t: Dictionary; priority?: boolean }) {
  const name = tr(product.name, locale);
  const soldOut = product.stock <= 0;
  const badge = soldOut ? t.product.outOfStock : product.compare_at_price && product.compare_at_price > product.price ? t.product.sale : product.is_new_arrival ? t.product.new : product.is_best_seller ? t.product.bestSeller : null;
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-mist-100">
        <ProductImage src={product.images[0]} alt={name} priority={priority} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          className={`transition-all duration-[1400ms] ease-luxe group-hover:scale-[1.04] ${product.images[1] ? "group-hover:opacity-0" : ""}`} />
        {product.images[1] && (
          <ProductImage src={product.images[1]} alt="" sizes="(min-width:1024px) 25vw, 50vw"
            className="scale-[1.04] opacity-0 transition-all duration-[1400ms] ease-luxe group-hover:scale-100 group-hover:opacity-100" />
        )}
        {badge && (
          <span className={`absolute start-3 top-3 px-2.5 py-1 text-[9px] uppercase tracking-wide2 ${soldOut ? "bg-paper text-mist-500" : "bg-ink text-paper"}`}>{badge}</span>
        )}
      </div>
      <div className="mt-4 text-center">
        <p className="eyebrow mb-1.5 text-[9px]">{product.category ? tr(product.category.name, locale) : product.gender === "men" ? t.nav.men : t.nav.women}</p>
        <h3 className="font-display text-lg font-normal leading-snug md:text-xl">{name}</h3>
        <p className="mt-1.5 text-sm">
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="me-2 text-mist-400 line-through">{formatPrice(product.compare_at_price, locale)}</span>
          )}
          <span>{formatPrice(product.price, locale)}</span>
        </p>
      </div>
    </Link>
  );
}

export function ProductGrid({ products, locale, t, priorityCount = 0 }: { products: Product[]; locale: Locale; t: Dictionary; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} locale={locale} t={t} priority={i < priorityCount} />
      ))}
    </div>
  );
}
