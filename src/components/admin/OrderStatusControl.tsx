"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteOrder, updateOrderStatus } from "@/app/admin/actions";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { STATUS_LABEL } from "./ui";

export function OrderStatusControl({ id, status }: { id: string; status: OrderStatus }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  const save = (next: OrderStatus) => {
    if (next === value) return;
    if (next === "cancelled" && !confirm("Cancel this order? Its items will be returned to stock.")) return;
    start(async () => {
      const res = await updateOrderStatus(id, next);
      if (res.ok) { setValue(next); setMsg("Status updated"); router.refresh(); }
      else setMsg(res.error);
    });
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {ORDER_STATUSES.map((s) => (
          <button key={s} disabled={pending} onClick={() => save(s)}
            className={`border px-3 py-2.5 text-[11px] uppercase tracking-wide2 transition-colors disabled:opacity-50 ${value === s ? "border-ink bg-ink text-paper" : "border-mist-300 hover:border-ink"}`}>
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-xs text-mist-600" role="status">{msg}</p>}
      <button disabled={pending} className="mt-6 text-xs text-mist-500 underline underline-offset-4 hover:text-ink"
        onClick={() => {
          if (!confirm("Delete this order permanently? This cannot be undone. (Tip: use “Cancelled” to keep a record.)")) return;
          start(async () => {
            const res = await deleteOrder(id);
            if (res.ok) router.push("/admin/orders"); else setMsg(res.error);
          });
        }}>
        Delete order permanently
      </button>
    </div>
  );
}
