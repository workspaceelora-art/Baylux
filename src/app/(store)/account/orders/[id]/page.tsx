import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { OrderItems, OrderMeta, StatusTrack } from "@/components/order/OrderSummary";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { getSettings } from "@/lib/data";
import { formatDate, whatsappLink } from "@/lib/format";
import { fmt } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";
import { createClient, getUser } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default async function AccountOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect("/account/login");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  // Row Level Security guarantees customers only ever receive their own orders.
  const { data } = await supabase.from("orders").select("*, order_items(*), order_status_history(status, created_at)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const order = data as Order;
  const [{ t, locale }, settings] = await Promise.all([getI18n(), getSettings()]);
  const history = [...(order.order_status_history ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));

  return (
    <div className="container-luxe max-w-3xl py-14 md:py-20">
      <Link href="/account" className="text-[11px] uppercase tracking-wide2 text-mist-500 hover:text-ink">← {t.account.myOrders}</Link>
      <h1 className="mb-10 mt-6 font-display text-4xl font-light">{t.order.number} {order.order_number}</h1>
      <div className="space-y-10 border border-mist-200 p-6 md:p-10">
        <StatusTrack status={order.status} t={t} />
        <OrderMeta order={order} t={t} locale={locale} />
        <OrderItems items={order.order_items ?? []} order={order} t={t} locale={locale} />
        {history.length > 0 && (
          <div>
            <h2 className="label">{t.order.history}</h2>
            <ul className="space-y-2 text-sm">
              {history.map((h, i) => (
                <li key={i} className="flex justify-between border-b border-mist-100 pb-2"><span>{t.status[h.status]}</span><span className="text-mist-500">{formatDate(h.created_at, locale, true)}</span></li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <a href={whatsappLink(settings.whatsapp_number, fmt(t.order.whatsappMessage, { n: order.order_number }))} target="_blank" rel="noopener noreferrer" className="btn mt-8">
        <WhatsAppIcon size={18} /> {t.order.whatsapp}
      </a>
    </div>
  );
}
