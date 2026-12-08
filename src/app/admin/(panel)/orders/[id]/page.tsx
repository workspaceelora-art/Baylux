import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusControl } from "@/components/admin/OrderStatusControl";
import { Card, PageHeader, STATUS_LABEL, StatusBadge, dateTime, money } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { whatsappLink } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export const metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*, order_items(*), order_status_history(status, created_at)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order;
  const history = [...(o.order_status_history ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at));

  let previous: { id: string; order_number: string; status: Order["status"]; total: number; created_at: string }[] = [];
  const { data: prev } = await supabase.from("orders").select("id, order_number, status, total, created_at").eq("phone", o.phone).neq("id", o.id).order("created_at", { ascending: false }).limit(5);
  previous = prev ?? [];

  const phoneDigits = o.phone.replace(/\D/g, "").replace(/^0/, "212");
  const waMsg = `Bonjour ${o.full_name}, BAYLUX Watches vous contacte au sujet de votre commande ${o.order_number}.`;

  return (
    <>
      <Link href="/admin/orders" className="text-xs text-mist-500 hover:text-ink">← All orders</Link>
      <PageHeader title={`Order ${o.order_number}`} sub={dateTime(o.created_at)} action={<StatusBadge status={o.status} />} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="border-b border-mist-200 px-5 py-4 text-[11px] uppercase tracking-wide2">Products</h2>
            <ul className="divide-y divide-mist-100">
              {(o.order_items ?? []).map((i, idx) => (
                <li key={idx} className="flex items-center gap-4 px-5 py-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {i.product_image ? <img src={i.product_image} alt="" className="h-16 w-12 bg-mist-100 object-cover" /> : <div className="h-16 w-12 bg-mist-100" />}
                  <div className="flex-1 text-sm">
                    <p>{i.product_name}</p>
                    <p className="text-xs text-mist-500">{[i.color, i.variation].filter(Boolean).join(" · ") || "—"}</p>
                    <p className="text-xs text-mist-500">{i.quantity} × {money(i.unit_price)}</p>
                  </div>
                  <p className="text-sm">{money(i.line_total)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-mist-200 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-mist-500">Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-mist-500">Shipping</dt><dd>{money(o.shipping)}</dd></div>
              <div className="flex justify-between text-base"><dt>Total (cash on delivery)</dt><dd>{money(o.total)}</dd></div>
            </dl>
          </Card>
          <Card className="p-5">
            <h2 className="mb-4 text-[11px] uppercase tracking-wide2">Update status</h2>
            <OrderStatusControl id={o.id} status={o.status} />
          </Card>
          <Card>
            <h2 className="border-b border-mist-200 px-5 py-4 text-[11px] uppercase tracking-wide2">Order history</h2>
            <ul className="divide-y divide-mist-100 text-sm">
              {history.map((h, i) => (<li key={i} className="flex justify-between px-5 py-3"><span>{STATUS_LABEL[h.status]}</span><span className="text-mist-500">{dateTime(h.created_at)}</span></li>))}
            </ul>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-4 text-[11px] uppercase tracking-wide2">Customer</h2>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-xs text-mist-500">Name</dt><dd>{o.full_name}</dd></div>
              <div><dt className="text-xs text-mist-500">Phone</dt><dd><a href={`tel:${o.phone.replace(/\s/g, "")}`} className="underline underline-offset-4">{o.phone}</a></dd></div>
              <div><dt className="text-xs text-mist-500">City</dt><dd>{o.city}</dd></div>
              <div><dt className="text-xs text-mist-500">Address</dt><dd className="whitespace-pre-line">{o.address}</dd></div>
              {o.notes && <div><dt className="text-xs text-mist-500">Customer note</dt><dd className="whitespace-pre-line">{o.notes}</dd></div>}
              <div><dt className="text-xs text-mist-500">Language</dt><dd className="uppercase">{o.language}</dd></div>
              <div><dt className="text-xs text-mist-500">Account</dt><dd>{o.user_id ? "Registered customer" : "Guest checkout"}</dd></div>
            </dl>
            <a href={whatsappLink(phoneDigits, waMsg)} target="_blank" rel="noopener noreferrer" className="btn mt-6 w-full"><WhatsAppIcon size={18} /> WhatsApp customer</a>
          </Card>
          {previous.length > 0 && (
            <Card>
              <h2 className="border-b border-mist-200 px-5 py-4 text-[11px] uppercase tracking-wide2">Other orders from this phone</h2>
              <ul className="divide-y divide-mist-100 text-sm">
                {previous.map((p) => (<li key={p.id}><Link href={`/admin/orders/${p.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-mist-50"><span>{p.order_number}</span><StatusBadge status={p.status} /></Link></li>))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
