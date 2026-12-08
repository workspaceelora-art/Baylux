import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import type { Category, Product } from "@/lib/types";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("*").order("sort_order"),
  ]);
  if (!product) notFound();
  const p = { ...product, price: Number(product.price), compare_at_price: product.compare_at_price ? Number(product.compare_at_price) : null } as Product;
  return (
    <>
      <Link href="/admin/products" className="text-xs text-mist-500 hover:text-ink">← Products</Link>
      <PageHeader title={p.name.fr || "Product"} sub={created ? "✓ Product created" : undefined} />
      <ProductForm key={p.id} product={p} categories={(categories ?? []) as Category[]} />
    </>
  );
}
