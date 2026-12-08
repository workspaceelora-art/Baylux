"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleProductFlag, updateStock } from "@/app/admin/actions";

type Flag = "is_featured" | "is_best_seller" | "is_new_arrival" | "active";

export function FlagToggle({ id, flag, value, label }: { id: string; flag: Flag; value: boolean; label: string }) {
  const router = useRouter();
  const [on, setOn] = useState(value);
  const [pending, start] = useTransition();
  return (
    <button type="button" title={label} aria-pressed={on} disabled={pending}
      onClick={() => start(async () => { const res = await toggleProductFlag(id, flag, !on); if (res.ok) { setOn(!on); router.refresh(); } })}
      className={`border px-2 py-1 text-[9px] uppercase tracking-wide2 transition-colors disabled:opacity-50 ${on ? "border-ink bg-ink text-paper" : "border-mist-300 text-mist-400 hover:border-ink hover:text-ink"}`}>
      {label}
    </button>
  );
}

export function StockInput({ id, value }: { id: string; value: number }) {
  const [v, setV] = useState(String(value));
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const save = async () => {
    const n = parseInt(v, 10);
    if (Number.isNaN(n) || n < 0 || n === value) return setV(String(value));
    setState("saving");
    const res = await updateStock(id, n);
    setState(res.ok ? "saved" : "error");
    setTimeout(() => setState("idle"), 1500);
  };
  return (
    <div className="flex items-center gap-1">
      <input type="number" min={0} value={v} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
        className={`w-16 border px-2 py-1 text-sm ${Number(v) === 0 ? "border-ink" : "border-mist-300"}`} aria-label="Stock" />
      <span className="w-3 text-xs">{state === "saved" ? "✓" : state === "error" ? "!" : ""}</span>
    </div>
  );
}
