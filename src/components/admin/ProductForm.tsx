"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { ImageUploader } from "./ImageUploader";
import { TranslatedInput, tri, type Tri } from "./TranslatedInput";

type ColorRow = { name: Tri; hex: string };

export function ProductForm({ product, categories }: { product: Product | null; categories: Category[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [name, setName] = useState(tri(product?.name));
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [description, setDescription] = useState(tri(product?.description));
  const [details, setDetails] = useState(tri(product?.details));
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [compareAt, setCompareAt] = useState(product?.compare_at_price ? String(product.compare_at_price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [gender, setGender] = useState<"men" | "women">(product?.gender ?? "men");
  const [categoryId, setCategoryId] = useState<string>(product?.category_id ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [colors, setColors] = useState<ColorRow[]>((product?.colors ?? []).map((c) => ({ name: tri(c.name), hex: c.hex })));
  const [variations, setVariations] = useState<Tri[]>((product?.variations ?? []).map((v) => tri(v)));
  const [flags, setFlags] = useState({
    is_featured: product?.is_featured ?? false,
    is_best_seller: product?.is_best_seller ?? false,
    is_new_arrival: product?.is_new_arrival ?? true,
    active: product?.active ?? true,
  });

  const cats = categories.filter((c) => c.gender === gender);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    if (!name.fr.trim()) return setError("The French name is required.");
    if (!price || Number(price) < 0) return setError("Enter a valid price.");
    if (!images.length) return setError("Add at least one product photo.");
    start(async () => {
      const res = await saveProduct({
        id: product?.id,
        slug: slug || slugify(name.fr),
        name, description, details,
        price: Number(price),
        compare_at_price: compareAt ? Number(compareAt) : null,
        stock: Number(stock || 0),
        gender,
        category_id: categoryId || null,
        images,
        colors,
        variations,
        ...flags,
      });
      if (!res.ok) return setError(res.error);
      setSaved(true);
      if (!product && res.id) router.replace(`/admin/products/${res.id}?created=1`);
      else router.refresh();
    });
  };

  const remove = () => {
    if (!product || !confirm(`Delete “${product.name.fr}”? This cannot be undone. Past orders keep their details.`)) return;
    start(async () => {
      const res = await deleteProduct(product.id);
      if (res.ok) router.push("/admin/products");
      else setError(res.error);
    });
  };

  const section = "border border-mist-200 bg-paper p-5 md:p-6";

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className={section}>
          <h2 className="mb-5 text-[11px] uppercase tracking-wide2">Information</h2>
          <div className="space-y-5">
            <TranslatedInput label="Product name" required value={name} onChange={(v) => { setName(v); if (!slugTouched) setSlug(slugify(v.fr)); }} />
            <div>
              <label className="label" htmlFor="pf-slug">URL slug</label>
              <div className="flex items-center gap-2 text-sm text-mist-500"><span>/product/</span>
                <input id="pf-slug" className="input py-2.5" value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} placeholder="monaco-classique" />
              </div>
            </div>
            <TranslatedInput label="Description" multiline rows={4} value={description} onChange={setDescription} />
            <TranslatedInput label="Product details (one per line)" multiline rows={5} value={details} onChange={setDetails} hint="e.g. Automatic movement ↵ 40 mm steel case ↵ Sapphire crystal" />
          </div>
        </div>

        <div className={section}>
          <h2 className="mb-1 text-[11px] uppercase tracking-wide2">Photos</h2>
          <p className="mb-5 text-xs text-mist-500">The first photo is the main image. Portrait 4:5 photos look best. Large photos are optimised automatically.</p>
          <ImageUploader value={images} onChange={setImages} folder="products" max={10} />
        </div>

        <div className={section}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[11px] uppercase tracking-wide2">Available colours</h2>
            <button type="button" className="text-xs underline underline-offset-4" onClick={() => setColors([...colors, { name: tri(), hex: "#000000" }])}>+ Add colour</button>
          </div>
          {colors.length === 0 && <p className="text-xs text-mist-500">No colour options.</p>}
          <div className="space-y-4">
            {colors.map((c, i) => (
              <div key={i} className="flex items-end gap-3 border-b border-mist-100 pb-4">
                <label className="shrink-0">
                  <span className="label">Swatch</span>
                  <input type="color" value={c.hex} onChange={(e) => setColors(colors.map((x, k) => (k === i ? { ...x, hex: e.target.value } : x)))} className="h-[50px] w-14 cursor-pointer border border-mist-300 bg-paper p-1" />
                </label>
                <div className="flex-1"><TranslatedInput label="Colour name" value={c.name} onChange={(v) => setColors(colors.map((x, k) => (k === i ? { ...x, name: v } : x)))} /></div>
                <button type="button" onClick={() => setColors(colors.filter((_, k) => k !== i))} className="pb-3 text-xs text-mist-500 underline">Remove</button>
              </div>
            ))}
          </div>
        </div>

        <div className={section}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[11px] uppercase tracking-wide2">Variations (strap, size…)</h2>
            <button type="button" className="text-xs underline underline-offset-4" onClick={() => setVariations([...variations, tri()])}>+ Add variation</button>
          </div>
          {variations.length === 0 && <p className="text-xs text-mist-500">No variations.</p>}
          <div className="space-y-4">
            {variations.map((v, i) => (
              <div key={i} className="flex items-end gap-3">
                <div className="flex-1"><TranslatedInput label={`Variation ${i + 1}`} value={v} onChange={(nv) => setVariations(variations.map((x, k) => (k === i ? nv : x)))} /></div>
                <button type="button" onClick={() => setVariations(variations.filter((_, k) => k !== i))} className="pb-3 text-xs text-mist-500 underline">Remove</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className={`${section} lg:sticky lg:top-6`}>
          <h2 className="mb-5 text-[11px] uppercase tracking-wide2">Price & stock</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="label" htmlFor="pf-price">Price (DH) *</label><input id="pf-price" type="number" min="0" step="0.01" inputMode="decimal" className="input" value={price} onChange={(e) => setPrice(e.target.value)} required /></div>
            <div><label className="label" htmlFor="pf-compare">Old price</label><input id="pf-compare" type="number" min="0" step="0.01" className="input" value={compareAt} onChange={(e) => setCompareAt(e.target.value)} placeholder="optional" /></div>
            <div><label className="label" htmlFor="pf-stock">Stock *</label><input id="pf-stock" type="number" min="0" step="1" className="input" value={stock} onChange={(e) => setStock(e.target.value)} /></div>
          </div>

          <h2 className="mb-4 mt-8 text-[11px] uppercase tracking-wide2">Category</h2>
          <div className="mb-4 grid grid-cols-2 gap-2">
            {(["men", "women"] as const).map((g) => (
              <button type="button" key={g} onClick={() => { setGender(g); setCategoryId(""); }} className={`border py-2.5 text-[11px] uppercase tracking-wide2 ${gender === g ? "border-ink bg-ink text-paper" : "border-mist-300"}`}>{g === "men" ? "Men" : "Women"}</button>
            ))}
          </div>
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Category">
            <option value="">— No category —</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name.fr || c.slug}</option>)}
          </select>
          <Link href="/admin/categories" className="mt-2 inline-block text-xs text-mist-500 underline underline-offset-4">Manage categories</Link>

          <h2 className="mb-3 mt-8 text-[11px] uppercase tracking-wide2">Visibility</h2>
          <div className="space-y-3 text-sm">
            {([
              ["active", "Visible on the website"],
              ["is_featured", "Featured on homepage"],
              ["is_best_seller", "Best seller"],
              ["is_new_arrival", "New arrival"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" className="h-4 w-4 accent-black" checked={flags[key]} onChange={(e) => setFlags({ ...flags, [key]: e.target.checked })} />
                {label}
              </label>
            ))}
          </div>

          {error && <p className="mt-6 border border-ink bg-mist-50 px-3 py-2 text-sm" role="alert">{error}</p>}
          {saved && !error && <p className="mt-6 text-sm" role="status">✓ Saved</p>}
          <button className="btn mt-6 w-full" disabled={pending}>{pending ? "Saving…" : product ? "Save changes" : "Create product"}</button>
          {product && (
            <div className="mt-4 flex justify-between text-xs">
              <Link href={`/product/${product.slug}`} target="_blank" className="underline underline-offset-4">View on site</Link>
              <button type="button" onClick={remove} disabled={pending} className="text-mist-500 underline underline-offset-4 hover:text-ink">Delete product</button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
