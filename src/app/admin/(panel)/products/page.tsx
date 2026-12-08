import Link from "next/link";
import { FlagToggle, StockInput } from "@/components/admin/ProductRowControls";
import { Card, EmptyState, PageHeader, money } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; gender?: string }> }) {
  const { q = "", gender } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("products").select("*, category:categories(*)").order("created_at", { ascending: false });
  if (gender === "men" || gender === "women") query = query.eq("gender", gender);
  const { data, error } = await query;
  const needle = q.trim().toLowerCase();
  const products = ((data ?? []) as Product[]).filter((p) => !needle || [p.slug, p.name.fr, p.name.en, p.name.ar].some((s) => s?.toLowerCase().includes(needle)));

  return (
    <>
      <PageHeader title="Products" sub={`${products.length} product${products.length === 1 ? "" : "s"}`} action={<Link href="/admin/products/new" className="btn min-h-[44px]">+ New product</Link>} />
      <form className="mb-6 flex flex-wrap gap-3" action="/admin/products">
        <input name="q" defaultValue={q} placeholder="Search products" className="input max-w-xs py-2.5" />
        <select name="gender" defaultValue={gender ?? ""} className="input w-auto py-2.5"><option value="">All</option><option value="men">Men</option><option value="women">Women</option></select>
        <button className="btn-outline min-h-[44px]">Filter</button>
      </form>
      {error && <p className="mb-4 text-sm">Error: {error.message}</p>}
      <Card>
        {products.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-mist-200 text-left text-[10px] uppercase tracking-wide2 text-mist-500">
                <tr><th className="px-5 py-3 font-normal">Product</th><th className="px-3 py-3 font-normal">Category</th><th className="px-3 py-3 font-normal">Price</th><th className="px-3 py-3 font-normal">Stock</th><th className="px-3 py-3 font-normal">Flags</th><th className="px-5 py-3 font-normal" /></tr>
              </thead>
              <tbody className="divide-y divide-mist-100">
                {products.map((p) => (
                  <tr key={p.id} className={p.active ? "" : "opacity-60"}>
                    <td className="px-5 py-3">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.images[0] ? <img src={p.images[0]} alt="" className="h-14 w-11 shrink-0 bg-mist-100 object-cover" /> : <span className="h-14 w-11 shrink-0 bg-mist-100" />}
                        <span><span className="block">{p.name.fr}</span><span className="text-xs text-mist-500">/{p.slug}</span></span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-xs">{p.gender === "men" ? "Men" : "Women"}{p.category ? ` · ${p.category.name.fr}` : ""}</td>
                    <td className="px-3 py-3">{money(p.price)}{p.compare_at_price ? <span className="block text-xs text-mist-400 line-through">{money(p.compare_at_price)}</span> : null}</td>
                    <td className="px-3 py-3"><StockInput id={p.id} value={p.stock} /></td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        <FlagToggle id={p.id} flag="active" value={p.active} label="Visible" />
                        <FlagToggle id={p.id} flag="is_featured" value={p.is_featured} label="Featured" />
                        <FlagToggle id={p.id} flag="is_best_seller" value={p.is_best_seller} label="Best" />
                        <FlagToggle id={p.id} flag="is_new_arrival" value={p.is_new_arrival} label="New" />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right"><Link href={`/admin/products/${p.id}`} className="text-xs underline underline-offset-4">Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState text="No products found." action={{ href: "/admin/products/new", label: "Add your first product" }} />}
      </Card>
    </>
  );
}
