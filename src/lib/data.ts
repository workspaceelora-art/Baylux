import "server-only";
import { cache } from "react";
import { seedCategories, seedProducts } from "./catalog-seed";
import { isSupabaseConfigured } from "./config";
import { createClient } from "./supabase/server";
import type { Banner, Category, Gender, Product, Review, Settings } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  whatsapp_number: "212600000000",
  contact_email: "contact@baylux.ma",
  contact_phone: "+212 6 00 00 00 00",
  address: "Casablanca, Maroc",
  instagram_url: "https://instagram.com/",
  facebook_url: "https://facebook.com/",
  tiktok_url: "https://tiktok.com/",
  logo_url: null,
  shipping_fee: 0,
  enabled_languages: ["fr", "ar", "en"],
  default_language: "fr",
};

// ---------------------------------------------------------------------------
// Demo catalogue (used only when Supabase isn't configured yet)
// ---------------------------------------------------------------------------
const demoCategories: Category[] = seedCategories.map((c) => ({ id: `${c.gender}-${c.slug}`, ...c }));
const demoProducts: Product[] = seedProducts.map((p, i) => ({
  id: `demo-${p.slug}`,
  slug: p.slug,
  name: p.name,
  description: p.description,
  details: p.details,
  price: p.price,
  compare_at_price: p.compare_at_price ?? null,
  stock: p.stock,
  gender: p.gender,
  category_id: `${p.gender}-${p.category}`,
  category: demoCategories.find((c) => c.id === `${p.gender}-${p.category}`) ?? null,
  images: p.images,
  colors: p.colors,
  variations: p.variations,
  is_featured: !!p.is_featured,
  is_best_seller: !!p.is_best_seller,
  is_new_arrival: !!p.is_new_arrival,
  active: true,
  created_at: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(),
}));

const PRODUCT_SELECT = "*, category:categories(*)";

function normalizeProduct(p: Record<string, unknown>): Product {
  const r = p as unknown as Product;
  return {
    ...r,
    price: Number(r.price),
    compare_at_price: r.compare_at_price === null || r.compare_at_price === undefined ? null : Number(r.compare_at_price),
    images: r.images ?? [],
    colors: Array.isArray(r.colors) ? r.colors : [],
    variations: Array.isArray(r.variations) ? r.variations : [],
  };
}

export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSupabaseConfigured) return DEFAULT_SETTINGS;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return DEFAULT_SETTINGS;
    const enabled = (data.enabled_languages ?? []).filter((l: string) => ["fr", "en", "ar"].includes(l));
    return {
      ...DEFAULT_SETTINGS,
      ...data,
      shipping_fee: Number(data.shipping_fee ?? 0),
      enabled_languages: enabled.length ? enabled : DEFAULT_SETTINGS.enabled_languages,
    } as Settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export const getBanners = cache(async (): Promise<Banner[]> => {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("banners").select("*").eq("active", true).order("sort_order");
  return (data ?? []) as Banner[];
});

export const getCategories = cache(async (gender?: Gender): Promise<Category[]> => {
  if (!isSupabaseConfigured) return demoCategories.filter((c) => !gender || c.gender === gender);
  const supabase = await createClient();
  let q = supabase.from("categories").select("*").order("gender").order("sort_order");
  if (gender) q = q.eq("gender", gender);
  const { data } = await q;
  return (data ?? []) as Category[];
});

export type ProductQuery = {
  gender?: Gender;
  categorySlug?: string;
  sort?: "newest" | "price_asc" | "price_desc";
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  limit?: number;
  excludeId?: string;
};

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const { gender, categorySlug, sort = "newest", featured, bestSeller, newArrival, limit, excludeId } = query;

  if (!isSupabaseConfigured) {
    let list = demoProducts.filter(
      (p) =>
        (!gender || p.gender === gender) &&
        (!categorySlug || p.category?.slug === categorySlug) &&
        (!featured || p.is_featured) &&
        (!bestSeller || p.is_best_seller) &&
        (!newArrival || p.is_new_arrival) &&
        p.id !== excludeId,
    );
    list = [...list].sort((a, b) =>
      sort === "price_asc" ? a.price - b.price : sort === "price_desc" ? b.price - a.price : b.created_at.localeCompare(a.created_at),
    );
    return limit ? list.slice(0, limit) : list;
  }

  const supabase = await createClient();
  let categoryIds: string[] | null = null;
  if (categorySlug) {
    let cq = supabase.from("categories").select("id").eq("slug", categorySlug);
    if (gender) cq = cq.eq("gender", gender);
    const { data } = await cq;
    categoryIds = (data ?? []).map((c: { id: string }) => c.id);
    if (!categoryIds.length) return [];
  }

  let q = supabase.from("products").select(PRODUCT_SELECT).eq("active", true);
  if (gender) q = q.eq("gender", gender);
  if (categoryIds) q = q.in("category_id", categoryIds);
  if (featured) q = q.eq("is_featured", true);
  if (bestSeller) q = q.eq("is_best_seller", true);
  if (newArrival) q = q.eq("is_new_arrival", true);
  if (excludeId) q = q.neq("id", excludeId);
  q = sort === "price_asc" ? q.order("price", { ascending: true }) : sort === "price_desc" ? q.order("price", { ascending: false }) : q.order("created_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []).map(normalizeProduct);
}

/** Homepage "new arrivals": flagged products first, topped up with the most recent ones. */
export async function getNewArrivals(limit = 4): Promise<Product[]> {
  const flagged = await getProducts({ newArrival: true, limit });
  if (flagged.length >= limit) return flagged;
  const recent = await getProducts({ limit: limit * 2 });
  const ids = new Set(flagged.map((p) => p.id));
  return [...flagged, ...recent.filter((p) => !ids.has(p.id))].slice(0, limit);
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  if (!isSupabaseConfigured) return demoProducts.find((p) => p.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  return data ? normalizeProduct(data) : null;
});

export async function getApprovedReviews(opts: { productId?: string; limit?: number } = {}) {
  if (!isSupabaseConfigured) return { reviews: [] as Review[], count: 0, average: 0 };
  const supabase = await createClient();
  let q = supabase.from("reviews").select("*", { count: "exact" }).eq("status", "approved").order("created_at", { ascending: false });
  if (opts.productId) q = q.eq("product_id", opts.productId);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, count } = await q;

  let avgQ = supabase.from("reviews").select("rating").eq("status", "approved");
  if (opts.productId) avgQ = avgQ.eq("product_id", opts.productId);
  const { data: ratings } = await avgQ.limit(5000);
  const list = (ratings ?? []) as { rating: number }[];
  const average = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  return { reviews: (data ?? []) as Review[], count: count ?? 0, average };
}

export async function getAllProductSlugs(): Promise<{ slug: string; updated_at?: string }[]> {
  if (!isSupabaseConfigured) return demoProducts.map((p) => ({ slug: p.slug }));
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("slug, updated_at").eq("active", true);
  return data ?? [];
}

/** Fresh price / stock for the cart (called from the browser through a server action). */
export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const unique = Array.from(new Set(ids)).slice(0, 50);
  if (!unique.length) return [];
  if (!isSupabaseConfigured) return demoProducts.filter((p) => unique.includes(p.id));
  const supabase = await createClient();
  const { data } = await supabase.from("products").select(PRODUCT_SELECT).in("id", unique).eq("active", true);
  return (data ?? []).map(normalizeProduct);
}
