import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { customerSignOut } from "@/app/actions";
import { ProfileForm } from "@/components/account/ProfileForm";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { getSettings } from "@/lib/data";
import { formatDate, formatPrice, whatsappLink } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { createClient, getUser } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/account/login");
  const supabase = await createClient();
  const [{ t, locale }, settings, { data: profile }, { data: orders }] = await Promise.all([
    getI18n(),
    getSettings(),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id, order_number, status, total, created_at, order_items(quantity)").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  const list = (orders ?? []) as (Order & { order_items: { quantity: number }[] })[];

  return (
    <div className="container-luxe py-14 md:py-20">
      <header className="mb-14 flex flex-col items-center gap-3 text-center">
        <p className="eyebrow">{t.account.welcome}</p>
        <h1 className="font-display text-4xl font-light md:text-5xl" dir="auto">{profile?.full_name || t.account.title}</h1>
        <form action={customerSignOut}><button className="mt-2 text-[11px] uppercase tracking-wide2 text-mist-500 underline underline-offset-4">{t.account.logout}</button></form>
      </header>
      <div className="grid gap-14 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <h2 className="mb-6 text-[11px] uppercase tracking-luxe">{t.account.myOrders}</h2>
          {list.length ? (
            <ul className="divide-y divide-mist-200 border-y border-mist-200">
              {list.map((o) => (
                <li key={o.id}>
                  <Link href={`/account/orders/${o.id}`} className="flex items-center justify-between gap-4 py-5 transition-colors hover:bg-mist-50 md:px-3">
                    <div>
                      <p className="font-normal">{o.order_number}</p>
                      <p className="mt-1 text-xs text-mist-500">{formatDate(o.created_at, locale)} · {o.order_items.reduce((s, i) => s + i.quantity, 0)} ×</p>
                    </div>
                    <div className="text-end">
                      <p className="text-sm">{formatPrice(Number(o.total), locale)}</p>
                      <span className={`mt-1 inline-block px-2 py-0.5 text-[10px] uppercase tracking-wide2 ${o.status === "delivered" ? "bg-ink text-paper" : o.status === "cancelled" ? "text-mist-400 line-through" : "border border-ink"}`}>{t.status[o.status]}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border border-dashed border-mist-300 p-10 text-center">
              <p className="text-sm text-mist-500">{t.account.noOrders}</p>
              <Link href="/collections/all" className="btn-outline mt-6">{t.cart.continue}</Link>
            </div>
          )}
          <a href={whatsappLink(settings.whatsapp_number, t.common.whatsappHello)} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-3 text-sm underline-offset-4 hover:underline">
            <WhatsAppIcon size={20} /> {t.account.support}
          </a>
        </section>
        <section className="lg:col-span-5">
          <div className="border border-mist-200 p-6 md:p-8">
            <h2 className="mb-6 text-[11px] uppercase tracking-luxe">{t.account.profile}</h2>
            <ProfileForm profile={{ email: profile?.email ?? user.email ?? "", full_name: profile?.full_name ?? "", phone: profile?.phone ?? "", city: profile?.city ?? "", address: profile?.address ?? "" }} />
          </div>
        </section>
      </div>
    </div>
  );
}
