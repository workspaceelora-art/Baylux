"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { MEDIA_BUCKET, isSupabaseConfigured } from "@/lib/config";
import { PHONE_RE, normalizePhone } from "@/lib/format";
import { createClient, getIsAdmin } from "@/lib/supabase/server";
import { ORDER_STATUSES } from "@/lib/types";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

/** Every admin action re-checks the role on the server. RLS enforces it again in the database. */
async function requireAdmin() {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured");
  if (!(await getIsAdmin())) throw new Error("Not authorized");
  return createClient();
}

function revalidateStore() {
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------
export async function adminSignIn(_: { error?: string } | undefined, form: FormData): Promise<{ error?: string } | undefined> {
  if (!isSupabaseConfigured) return { error: "Supabase is not configured. Add your keys to .env.local first." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Invalid email or password." };
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { error: "This account does not have administrator access." };
  }
  redirect("/admin");
}

export async function adminSignOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
const translated = z.object({ fr: z.string().max(5000).default(""), en: z.string().max(5000).default(""), ar: z.string().max(5000).default("") });

const productSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes only").max(80),
  name: translated.refine((v) => v.fr.trim().length > 0, "French name is required"),
  description: translated,
  details: translated,
  price: z.coerce.number().min(0, "Price must be positive").max(10_000_000),
  compare_at_price: z.coerce.number().min(0).max(10_000_000).nullable(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").max(1_000_000),
  gender: z.enum(["men", "women"]),
  category_id: z.string().uuid().nullable(),
  images: z.array(z.string().max(1000)).max(12),
  colors: z.array(z.object({ name: translated, hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Colour must be a hex value like #000000") })).max(20),
  variations: z.array(translated).max(20),
  is_featured: z.boolean(),
  is_best_seller: z.boolean(),
  is_new_arrival: z.boolean(),
  active: z.boolean(),
});
export type ProductPayload = z.input<typeof productSchema>;

export async function saveProduct(payload: ProductPayload): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const parsed = productSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  const { id, ...data } = parsed.data;
  const row = {
    ...data,
    compare_at_price: data.compare_at_price && data.compare_at_price > 0 ? data.compare_at_price : null,
    colors: data.colors.filter((c) => c.name.fr.trim() || c.name.en.trim() || c.name.ar.trim()),
    variations: data.variations.filter((v) => v.fr.trim() || v.en.trim() || v.ar.trim()),
  };
  const res = id
    ? await supabase.from("products").update(row).eq("id", id).select("id").single()
    : await supabase.from("products").insert(row).select("id").single();
  if (res.error) {
    if (res.error.code === "23505") return { ok: false, error: "This slug is already used by another product." };
    return { ok: false, error: res.error.message };
  }
  revalidateStore();
  return { ok: true, id: res.data.id };
}

function storagePathFromUrl(url: string) {
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const i = url.indexOf(marker);
  return i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null;
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { data: product } = await supabase.from("products").select("images").eq("id", id).maybeSingle();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  const paths = ((product?.images ?? []) as string[]).map(storagePathFromUrl).filter((p): p is string => !!p);
  if (paths.length) await supabase.storage.from(MEDIA_BUCKET).remove(paths);
  revalidateStore();
  return { ok: true };
}

const FLAGS = ["is_featured", "is_best_seller", "is_new_arrival", "active"] as const;
export async function toggleProductFlag(id: string, flag: (typeof FLAGS)[number], value: boolean): Promise<ActionResult> {
  if (!FLAGS.includes(flag)) return { ok: false, error: "Invalid flag" };
  const supabase = await requireAdmin();
  const { error } = await supabase.from("products").update({ [flag]: value }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateStore();
  return { ok: true };
}

export async function updateStock(id: string, stock: number): Promise<ActionResult> {
  if (!Number.isInteger(stock) || stock < 0) return { ok: false, error: "Invalid stock" };
  const supabase = await requireAdmin();
  const { error } = await supabase.from("products").update({ stock }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateStore();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
const categorySchema = z.object({
  id: z.string().uuid().optional(),
  gender: z.enum(["men", "women"]),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes only").max(60),
  name: translated.refine((v) => v.fr.trim().length > 0, "French name is required"),
  sort_order: z.coerce.number().int().min(0).max(999),
});

export async function saveCategory(payload: z.input<typeof categorySchema>): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const parsed = categorySchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  const { id, ...row } = parsed.data;
  const { error } = id ? await supabase.from("categories").update(row).eq("id", id) : await supabase.from("categories").insert(row);
  if (error) return { ok: false, error: error.code === "23505" ? "A category with this slug already exists for this gender." : error.message };
  revalidateStore();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateStore();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export async function updateOrderStatus(id: string, status: string): Promise<ActionResult> {
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) return { ok: false, error: "Invalid status" };
  const supabase = await requireAdmin();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin", "layout");
  revalidateStore();
  return { ok: true };
}

export async function deleteOrder(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function setReviewStatus(id: string, status: "approved" | "rejected" | "pending"): Promise<ActionResult> {
  if (!["approved", "rejected", "pending"].includes(status)) return { ok: false, error: "Invalid status" };
  const supabase = await requireAdmin();
  const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin", "layout");
  revalidateStore();
  return { ok: true };
}

export async function deleteReview(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin", "layout");
  revalidateStore();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Settings, languages & banners
// ---------------------------------------------------------------------------
const optionalUrl = z.union([z.literal(""), z.string().url("Social links must be full URLs (https://…)").max(300)]);
const settingsSchema = z.object({
  whatsapp_number: z.string().transform((v) => v.replace(/\D/g, "")).refine((v) => v.length >= 8 && v.length <= 15, "WhatsApp number: international format without + (e.g. 212612345678)"),
  contact_email: z.union([z.literal(""), z.string().email("Invalid contact email")]),
  contact_phone: z.string().max(30).transform(normalizePhone).refine((v) => v === "" || PHONE_RE.test(v), "Invalid contact phone"),
  address: z.string().max(300),
  instagram_url: optionalUrl,
  facebook_url: optionalUrl,
  tiktok_url: optionalUrl,
  logo_url: z.string().max(1000).nullable(),
  shipping_fee: z.coerce.number().min(0).max(100000),
  enabled_languages: z.array(z.enum(["fr", "en", "ar"])).min(1, "Enable at least one language"),
  default_language: z.enum(["fr", "en", "ar"]),
});
export type SettingsPayload = z.input<typeof settingsSchema>;

export async function saveSettings(payload: SettingsPayload): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const parsed = settingsSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  const s = parsed.data;
  if (!s.enabled_languages.includes(s.default_language)) return { ok: false, error: "The default language must be enabled." };
  const { error } = await supabase
    .from("settings")
    .update({ ...s, contact_email: s.contact_email || null, instagram_url: s.instagram_url || null, facebook_url: s.facebook_url || null, tiktok_url: s.tiktok_url || null, logo_url: s.logo_url || null })
    .eq("id", 1);
  if (error) return { ok: false, error: error.message };
  revalidateStore();
  return { ok: true };
}

const bannerSchema = z.object({
  id: z.string().uuid().optional(),
  image_url: z.string().min(1, "Upload an image").max(1000),
  title: translated,
  subtitle: translated,
  link: z.string().trim().max(300).refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//.test(v), "Link must start with / or https://"),
  sort_order: z.coerce.number().int().min(0).max(999),
  active: z.boolean(),
});
export type BannerPayload = z.input<typeof bannerSchema>;

export async function saveBanner(payload: BannerPayload): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const parsed = bannerSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  const { id, ...row } = parsed.data;
  const { error } = id ? await supabase.from("banners").update(row).eq("id", id) : await supabase.from("banners").insert(row);
  if (error) return { ok: false, error: error.message };
  revalidateStore();
  return { ok: true };
}

export async function deleteBanner(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("banners").select("image_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  const path = data?.image_url ? storagePathFromUrl(data.image_url) : null;
  if (path) await supabase.storage.from(MEDIA_BUCKET).remove([path]);
  revalidateStore();
  return { ok: true };
}
