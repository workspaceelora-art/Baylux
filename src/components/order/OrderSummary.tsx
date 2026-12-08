import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, Order, OrderItem, OrderStatus } from "@/lib/types";
import { ProductImage } from "../product/ProductImage";

const FLOW: OrderStatus[] = ["new", "confirmed", "preparing", "shipped", "delivered"];

export function StatusTrack({ status, t }: { status: OrderStatus; t: Dictionary }) {
  if (status === "cancelled") return <p className="inline-block border border-ink px-3 py-1.5 text-[11px] uppercase tracking-wide2">{t.status.cancelled}</p>;
  const current = FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1.5" aria-label={t.order.history}>
      {FLOW.map((s, i) => (
        <li key={s} className="flex flex-col gap-2">
          <span className={`h-0.5 ${i <= current ? "bg-ink" : "bg-mist-200"}`} />
          <span className={`text-[9px] uppercase leading-tight tracking-wide2 sm:text-[10px] ${i <= current ? "text-ink" : "text-mist-400"}`}>{t.status[s]}</span>
        </li>
      ))}
    </ol>
  );
}

export function OrderItems({ items, order, t, locale }: { items: OrderItem[]; order: Pick<Order, "subtotal" | "shipping" | "total">; t: Dictionary; locale: Locale }) {
  return (
    <div>
      <ul className="divide-y divide-mist-200 border-y border-mist-200">
        {items.map((i, idx) => (
          <li key={idx} className="flex gap-4 py-4">
            <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-mist-100"><ProductImage src={i.product_image} alt="" sizes="64px" /></div>
            <div className="flex-1 text-sm">
              {i.product_slug ? <Link href={`/product/${i.product_slug}`} className="font-display text-lg">{i.product_name}</Link> : <p className="font-display text-lg">{i.product_name}</p>}
              <p className="text-xs text-mist-500">{[i.color, i.variation].filter(Boolean).join(" · ")}</p>
              <p className="mt-1 text-xs text-mist-500">{i.quantity} × {formatPrice(Number(i.unit_price), locale)}</p>
            </div>
            <p className="text-sm">{formatPrice(Number(i.line_total), locale)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-mist-600">{t.cart.subtotal}</dt><dd>{formatPrice(Number(order.subtotal), locale)}</dd></div>
        <div className="flex justify-between"><dt className="text-mist-600">{t.cart.shipping}</dt><dd>{Number(order.shipping) > 0 ? formatPrice(Number(order.shipping), locale) : t.cart.free}</dd></div>
        <div className="flex justify-between border-t border-mist-200 pt-3 text-base"><dt className="text-[12px] uppercase tracking-wide2">{t.cart.total}</dt><dd>{formatPrice(Number(order.total), locale)}</dd></div>
      </dl>
    </div>
  );
}

export function OrderMeta({ order, t, locale }: { order: Order; t: Dictionary; locale: Locale }) {
  return (
    <dl className="grid gap-4 text-sm sm:grid-cols-2">
      <div><dt className="label">{t.order.date}</dt><dd>{formatDate(order.created_at, locale, true)}</dd></div>
      <div><dt className="label">{t.order.deliveryTo}</dt><dd>{order.full_name}<br /><span dir="ltr">{order.phone}</span><br />{order.address}, {order.city}</dd></div>
    </dl>
  );
}
