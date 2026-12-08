import Link from "next/link";
import { Card, EmptyState, PageHeader, STATUS_LABEL, StatusBadge, dateTime, money } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";

export const metadata = { title: "Orders" };
const PAGE_SIZE = 25;

type Search = { q?: string; status?: string; from?: string; to?: string; page?: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const status = ORDER_STATUSES.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const supabase = await createClient();

  let query = supabase.from("orders").select("id, order_number, full_name, phone, city, total, status, created_at, order_items(quantity)", { count: "exact" });
  if (status) query = query.eq("status", status);
  if (q) {
    // strip characters that have meaning in PostgREST filter syntax
    const safe = q.replace(/[,()*%\\]/g, " ").trim();
    if (safe) query = query.or(`order_number.ilike.*${safe}*,full_name.ilike.*${safe}*,phone.ilike.*${safe}*,city.ilike.*${safe}*`);
  }
  if (sp.from && /^\d{4}-\d{2}-\d{2}$/.test(sp.from)) query = query.gte("created_at", `${sp.from}T00:00:00`);
  if (sp.to && /^\d{4}-\d{2}-\d{2}$/.test(sp.to)) query = query.lte("created_at", `${sp.to}T23:59:59`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const countsRes = await Promise.all(ORDER_STATUSES.map((s) => supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", s)));
  const counts = Object.fromEntries(ORDER_STATUSES.map((s, i) => [s, countsRes[i].count ?? 0])) as Record<OrderStatus, number>;
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const link = (over: Partial<Search>) => {
    const p = new URLSearchParams();
    const merged = { q, status, from: sp.from, to: sp.to, ...over };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, String(v)));
    return `/admin/orders${p.toString() ? `?${p}` : ""}`;
  };
  const orders = (data ?? []) as (Order & { order_items: { quantity: number }[] })[];

  return (
    <>
      <PageHeader title="Orders" sub={`${count ?? 0} order${count === 1 ? "" : "s"}`} />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <Link href={link({ status: undefined, page: undefined })} className={`shrink-0 border px-3 py-1.5 text-[11px] uppercase tracking-wide2 ${!status ? "border-ink bg-ink text-paper" : "border-mist-300 bg-paper"}`}>All</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={link({ status: s, page: undefined })} className={`shrink-0 border px-3 py-1.5 text-[11px] uppercase tracking-wide2 ${status === s ? "border-ink bg-ink text-paper" : "border-mist-300 bg-paper"}`}>
            {STATUS_LABEL[s]} <span className="opacity-60">{counts[s]}</span>
          </Link>
        ))}
      </div>
      <form className="mb-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]" action="/admin/orders">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Search order #, name, phone or city" className="input py-2.5" />
        <input type="date" name="from" defaultValue={sp.from} className="input py-2.5" aria-label="From" />
        <input type="date" name="to" defaultValue={sp.to} className="input py-2.5" aria-label="To" />
        <button className="btn min-h-[44px]">Filter</button>
      </form>
      {error && <p className="mb-4 text-sm">Error: {error.message}</p>}
      <Card>
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-mist-200 text-left text-[10px] uppercase tracking-wide2 text-mist-500">
                <tr><th className="px-5 py-3 font-normal">Order</th><th className="px-3 py-3 font-normal">Customer</th><th className="px-3 py-3 font-normal">City</th><th className="px-3 py-3 font-normal">Items</th><th className="px-3 py-3 font-normal">Total</th><th className="px-3 py-3 font-normal">Status</th><th className="px-5 py-3 font-normal">Date</th></tr>
              </thead>
              <tbody className="divide-y divide-mist-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-mist-50">
                    <td className="px-5 py-3"><Link href={`/admin/orders/${o.id}`} className="underline-offset-4 hover:underline">{o.order_number}</Link></td>
                    <td className="px-3 py-3"><Link href={`/admin/orders/${o.id}`}>{o.full_name}<br /><span className="text-xs text-mist-500">{o.phone}</span></Link></td>
                    <td className="px-3 py-3">{o.city}</td>
                    <td className="px-3 py-3">{o.order_items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td className="px-3 py-3">{money(o.total)}</td>
                    <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3 text-xs text-mist-500">{dateTime(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState text={q || status || sp.from || sp.to ? "No orders match these filters." : "No orders yet. They will appear here as soon as customers check out."} />}
      </Card>
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 ? <Link href={link({ page: String(page - 1) })} className="btn-outline min-h-[40px] px-4">Previous</Link> : null}
          <span className="text-mist-500">Page {page} / {totalPages}</span>
          {page < totalPages ? <Link href={link({ page: String(page + 1) })} className="btn-outline min-h-[40px] px-4">Next</Link> : null}
        </div>
      )}
    </>
  );
}
