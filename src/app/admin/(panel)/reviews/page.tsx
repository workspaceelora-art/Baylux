import Link from "next/link";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { Card, EmptyState, PageHeader, dateTime } from "@/components/admin/ui";
import { Stars } from "@/components/ui/Stars";
import { createClient } from "@/lib/supabase/server";
import type { Review, ReviewStatus } from "@/lib/types";

export const metadata = { title: "Reviews" };
const TABS: { key: ReviewStatus; label: string }[] = [{ key: "pending", label: "Pending" }, { key: "approved", label: "Approved" }, { key: "rejected", label: "Rejected" }];

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const status: ReviewStatus = TABS.some((t) => t.key === sp.status) ? (sp.status as ReviewStatus) : "pending";
  const supabase = await createClient();
  const [{ data }, ...countRes] = await Promise.all([
    supabase.from("reviews").select("*, product:products(name, slug)").eq("status", status).order("created_at", { ascending: false }).limit(200),
    ...TABS.map((t) => supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", t.key)),
  ]);
  const reviews = (data ?? []) as (Review & { product: { name: { fr?: string }; slug: string } | null })[];

  return (
    <>
      <PageHeader title="Customer reviews" sub="New reviews stay hidden until you approve them." />
      <div className="mb-6 flex gap-2">
        {TABS.map((t, i) => (
          <Link key={t.key} href={`/admin/reviews?status=${t.key}`} className={`border px-4 py-2 text-[11px] uppercase tracking-wide2 ${status === t.key ? "border-ink bg-ink text-paper" : "border-mist-300 bg-paper"}`}>
            {t.label} <span className="opacity-60">{countRes[i].count ?? 0}</span>
          </Link>
        ))}
      </div>
      <Card>
        {reviews.length ? (
          <ul className="divide-y divide-mist-100">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-col gap-4 p-5 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3"><Stars rating={r.rating} /><span className="text-sm">{r.name}</span><span className="text-xs text-mist-500">{dateTime(r.created_at)}</span></div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-mist-700" dir="auto">{r.comment}</p>
                  {r.product && <p className="mt-2 text-xs text-mist-500">On: <Link href={`/product/${r.product.slug}`} target="_blank" className="underline">{r.product.name.fr}</Link></p>}
                </div>
                <ReviewActions id={r.id} status={r.status} />
              </li>
            ))}
          </ul>
        ) : <EmptyState text={status === "pending" ? "No reviews waiting for approval." : `No ${status} reviews.`} />}
      </Card>
    </>
  );
}
