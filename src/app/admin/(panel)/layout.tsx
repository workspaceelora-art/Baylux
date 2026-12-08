import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { createClient, getIsAdmin, getUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  // Defence in depth: middleware already checked; re-check here and in every server action.
  if (!(await getIsAdmin())) redirect("/admin/login");
  const user = await getUser();
  const supabase = await createClient();
  const [{ count: pendingReviews }, { count: newOrders }] = await Promise.all([
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  return (
    <div className="min-h-screen">
      <AdminNav email={user?.email ?? ""} pendingReviews={pendingReviews ?? 0} newOrders={newOrders ?? 0} />
      <div className="lg:pl-60">
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">{children}</div>
      </div>
    </div>
  );
}
