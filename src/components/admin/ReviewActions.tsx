"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteReview, setReviewStatus } from "@/app/admin/actions";
import type { ReviewStatus } from "@/lib/types";

export function ReviewActions({ id, status }: { id: string; status: ReviewStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean }>) => start(async () => { await fn(); router.refresh(); });
  return (
    <div className={`flex flex-wrap gap-2 ${pending ? "opacity-50" : ""}`}>
      {status !== "approved" && <button disabled={pending} onClick={() => run(() => setReviewStatus(id, "approved"))} className="bg-ink px-4 py-2 text-[10px] uppercase tracking-wide2 text-paper">Approve</button>}
      {status !== "rejected" && <button disabled={pending} onClick={() => run(() => setReviewStatus(id, "rejected"))} className="border border-ink px-4 py-2 text-[10px] uppercase tracking-wide2">Reject</button>}
      <button disabled={pending} onClick={() => confirm("Delete this review permanently?") && run(() => deleteReview(id))} className="px-2 py-2 text-[10px] uppercase tracking-wide2 text-mist-500 underline underline-offset-4">Delete</button>
    </div>
  );
}
