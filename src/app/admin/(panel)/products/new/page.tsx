import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  return (
    <>
      <Link href="/admin/products" className="text-xs text-mist-500 hover:text-ink">← Products</Link>
      <PageHeader title="New product" />
      <ProductForm product={null} categories={(data ?? []) as Category[]} />
    </>
  );
}
