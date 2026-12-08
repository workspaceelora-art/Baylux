import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderItems, OrderMeta, StatusTrack } from "@/components/order/OrderSummary";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { isSupabaseConfigured } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/format";
import { fmt } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";
import { createClient, getUser } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

export default async function OrderConfirmationPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(ref)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_order_by_ref", { p_ref: ref });
  if (!data) notFound();
  const order = data as Order;
  const [{ t, locale }, settings, user] = await Promise.all([getI18n(), getSettings(), getUser()]);

  return (
    <div className="container-luxe max-w-3xl py-16 md:py-24">
      <div className="text-center">
        <span className="mx-auto mb-8 flex h-14 w-14 items-center justify-center rounded-full border border-ink">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="m5 12 5 5 9-10" /></svg>
        </span>
        <p className="eyebrow mb-4">{t.order.number} {order.order_number}</p>
        <h1 className="font-display text-4xl font-light md:text-5xl">{t.order.thanks}</h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-mist-600">{t.order.received}</p>
      </div>
      <div className="mt-14 space-y-10 border border-mist-200 p-6 md:p-10">
        <StatusTrack status={order.status} t={t} />
        <OrderMeta order={order} t={t} locale={locale} />
        <OrderItems items={order.items ?? []} order={order} t={t} locale={locale} />
        <p className="text-xs text-mist-500">{t.checkout.cod}</p>
      </div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a href={whatsappLink(settings.whatsapp_number, fmt(t.order.whatsappMessage, { n: order.order_number }))} target="_blank" rel="noopener noreferrer" className="btn">
          <WhatsAppIcon size={18} /> {t.order.whatsapp}
        </a>
        {user ? <Link href="/account" className="btn-outline">{t.order.track}</Link> : <Link href="/collections/all" className="btn-outline">{t.order.continue}</Link>}
      </div>
    </div>
  );
}
