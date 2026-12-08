import Link from "next/link";
import { Card, PageHeader, StatusBadge, dateTime, money } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export const metadata = { title: "Dashboard" };

type Stats = {
  total_orders: number; total_revenue: number; delivered_revenue: number; pending_orders: number; new_orders: number;
  completed_orders: number; cancelled_orders: number; product_count: number; active_product_count: number;
  low_stock_count: number; pending_reviews: number;
  best_sellers: { product_id: string | null; name: string; image: string | null; units: number; revenue: number }[];
  revenue_last_30_days: { day: string; revenue: number }[];
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const [{ data: statsData, error }, { data: recent }, { data: lowStock }] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase.from("orders").select("id, order_number, full_name, city, total, status, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("products").select("id, name, stock").eq("active", true).lte("stock", 3).order("stock").limit(6),
  ]);
  if (error) return <p className="text-sm">Could not load statistics: {error.message}</p>;
  const s = statsData as Stats;
  const days = s.revenue_last_30_days ?? [];
  const max = Math.max(1, ...days.map((d) => Number(d.revenue)));
  const last30 = days.reduce((sum, d) => sum + Number(d.revenue), 0);

  const kpis = [
    { label: "Total orders", value: s.total_orders, href: "/admin/orders" },
    { label: "Total revenue", value: money(s.total_revenue), hint: "excluding cancelled" },
    { label: "Pending orders", value: s.pending_orders, hint: `${s.new_orders} new to confirm`, href: "/admin/orders?status=new" },
    { label: "Completed orders", value: s.completed_orders, hint: `${money(s.delivered_revenue)} delivered`, href: "/admin/orders?status=delivered" },
    { label: "Products", value: s.product_count, hint: `${s.active_product_count} visible · ${s.low_stock_count} low stock`, href: "/admin/products" },
    { label: "Reviews to moderate", value: s.pending_reviews, href: "/admin/reviews" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" sub="Overview of your store" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {kpis.map((k) => {
          const body = (
            <Card className="h-full p-5 transition-colors hover:border-ink md:p-6">
              <p className="text-[10px] uppercase tracking-wide2 text-mist-500">{k.label}</p>
              <p className="mt-3 text-2xl font-light md:text-3xl">{k.value}</p>
              {k.hint && <p className="mt-1 text-xs text-mist-500">{k.hint}</p>}
            </Card>
          );
          return k.href ? <Link key={k.label} href={k.href}>{body}</Link> : <div key={k.label}>{body}</div>;
        })}
      </div>

      <Card className="mt-6 p-5 md:p-6">
        <div className="mb-5 flex items-baseline justify-between">
          <p className="text-[10px] uppercase tracking-wide2 text-mist-500">Revenue · last 30 days</p>
          <p className="text-lg">{money(last30)}</p>
        </div>
        <div className="flex h-36 items-end gap-[3px]" role="img" aria-label="Daily revenue over the last 30 days">
          {days.map((d) => (
            <div key={d.day} className="group relative flex-1">
              <div className="w-full bg-ink transition-opacity group-hover:opacity-70" style={{ height: `${Math.max(2, (Number(d.revenue) / max) * 136)}px`, opacity: Number(d.revenue) ? 1 : 0.12 }} />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap bg-ink px-2 py-1 text-[10px] text-paper group-hover:block">
                {new Date(d.day).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} · {money(Number(d.revenue))}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4">
            <h2 className="text-[11px] uppercase tracking-wide2">Recent orders</h2>
            <Link href="/admin/orders" className="text-xs underline underline-offset-4">View all</Link>
          </div>
          {(recent ?? []).length ? (
            <ul className="divide-y divide-mist-100">
              {(recent as Order[]).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-mist-50">
                    <div className="min-w-0">
                      <p className="text-sm">{o.order_number} · <span className="text-mist-600">{o.full_name}</span></p>
                      <p className="text-xs text-mist-500">{o.city} · {dateTime(o.created_at)}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm">{money(o.total)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="p-8 text-center text-sm text-mist-500">No orders yet.</p>}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="border-b border-mist-200 px-5 py-4 text-[11px] uppercase tracking-wide2">Best-selling products</h2>
            {s.best_sellers.length ? (
              <ol className="divide-y divide-mist-100">
                {s.best_sellers.map((b, i) => (
                  <li key={(b.product_id ?? "x") + i} className="flex items-center gap-3 px-5 py-3">
                    <span className="w-4 text-xs text-mist-400">{i + 1}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {b.image ? <img src={b.image} alt="" className="h-10 w-8 bg-mist-100 object-cover" /> : <span className="h-10 w-8 bg-mist-100" />}
                    <span className="min-w-0 flex-1 truncate text-sm">{b.name}</span>
                    <span className="text-right text-xs text-mist-600">{b.units} sold<br />{money(b.revenue)}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="p-6 text-center text-sm text-mist-500">Sales will appear here.</p>}
          </Card>
          <Card>
            <h2 className="border-b border-mist-200 px-5 py-4 text-[11px] uppercase tracking-wide2">Low stock (≤ 3)</h2>
            {(lowStock ?? []).length ? (
              <ul className="divide-y divide-mist-100">
                {(lowStock as { id: string; name: { fr?: string }; stock: number }[]).map((p) => (
                  <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between px-5 py-3 text-sm hover:bg-mist-50"><span>{p.name.fr}</span><span className={p.stock === 0 ? "font-normal" : "text-mist-600"}>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</span></Link></li>
                ))}
              </ul>
            ) : <p className="p-6 text-center text-sm text-mist-500">All products are well stocked.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
