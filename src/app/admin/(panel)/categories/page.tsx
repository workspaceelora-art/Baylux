import { CategoryManager } from "@/components/admin/CategoryManager";
import { PageHeader } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("products").select("category_id"),
  ]);
  const counts: Record<string, number> = {};
  (products ?? []).forEach((p: { category_id: string | null }) => { if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1; });
  return (
    <>
      <PageHeader title="Categories" sub="Collections shown on the Men's and Women's pages" />
      <CategoryManager categories={(categories ?? []) as Category[]} counts={counts} />
    </>
  );
}
