import Link from "next/link";
import type { OrderStatus } from "@/lib/types";

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-light" style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>{title}</h1>
        {sub && <p className="mt-1 text-sm text-mist-500">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`border border-mist-200 bg-paper ${className}`}>{children}</div>;
}

export const STATUS_LABEL: Record<OrderStatus, string> = { new: "New", confirmed: "Confirmed", preparing: "Preparing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

export function StatusBadge({ status }: { status: OrderStatus }) {
  const style: Record<OrderStatus, string> = {
    new: "bg-ink text-paper",
    confirmed: "border border-ink text-ink",
    preparing: "border border-mist-400 text-mist-700",
    shipped: "bg-mist-200 text-ink",
    delivered: "bg-mist-100 text-mist-600",
    cancelled: "text-mist-400 line-through",
  };
  return <span className={`inline-block whitespace-nowrap px-2 py-0.5 text-[10px] uppercase tracking-wide2 ${style[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function EmptyState({ text, action }: { text: string; action?: { href: string; label: string } }) {
  return (
    <div className="p-12 text-center text-sm text-mist-500">
      {text}
      {action && <div className="mt-4"><Link href={action.href} className="btn-outline">{action.label}</Link></div>}
    </div>
  );
}

export const money = (n: number) => `${Number(n).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} DH`;
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Casablanca" });
