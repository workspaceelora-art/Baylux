"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { LANG_COOKIE, isSupabaseConfigured } from "@/lib/config";
import { getProductsByIds, getSettings } from "@/lib/data";
import { PHONE_RE, normalizePhone } from "@/lib/format";
import { createClient, getUser } from "@/lib/supabase/server";
import type { Locale, Product } from "@/lib/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---------------------------------------------------------------------------
// Language
// ---------------------------------------------------------------------------
export async function setLanguage(locale: Locale) {
  const settings = await getSettings();
  if (!settings.enabled_languages.includes(locale)) return;
  (await cookies()).set(LANG_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  const user = await getUser();
  if (user) {
    const supabase = await createClient();
    await supabase.from("profiles").update({ preferred_language: locale }).eq("id", user.id);
  }
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------------
// Cart: refresh prices / stock from the database
// ---------------------------------------------------------------------------
export async function refreshCart(ids: string[]): Promise<Pick<Product, "id" | "price" | "stock" | "name" | "images" | "slug">[]> {
  const valid = isSupabaseConfigured ? ids.filter((id) => UUID_RE.test(id)) : ids;
  const products = await getProductsByIds(valid);
  return products.map(({ id, price, stock, name, images, slug }) => ({ id, price, stock, name, images, slug }));
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------
const checkoutSchema = z.object({
  full_name: z.string().trim().min(2, "name").max(120, "name"),
  phone: z.string().transform(normalizePhone).refine((v) => PHONE_RE.test(v), "phone"),
  city: z.string().trim().min(2, "city").max(80, "city"),
  address: z.string().trim().min(5, "address").max(400, "address"),
  notes: z.string().trim().max(1000).optional().default(""),
  locale: z.enum(["fr", "en", "ar"]),
  items: z
    .array(
      z.object({
        product_id: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        color_index: z.number().int().min(0).nullable(),
        variation_index: z.number().int().min(0).nullable(),
      }),
    )
    .min(1, "empty")
    .max(30),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutResult =
  | { ok: true; ref: string; orderNumber: string }
  | { ok: false; error: "validation"; fields: Partial<Record<"full_name" | "phone" | "city" | "address", string>> }
  | { ok: false; error: "empty" | "stock" | "demo" | "generic"; slug?: string };

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (key === "items") return { ok: false, error: "empty" };
      fields[key] = issue.message;
    }
    return { ok: false, error: "validation", fields };
  }
  if (!isSupabaseConfigured) return { ok: false, error: "demo" };

  const { items, locale, ...customer } = parsed.data;
  if (items.some((i) => !UUID_RE.test(i.product_id))) return { ok: false, error: "stock" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("place_order", {
    p_customer: customer,
    p_items: items,
    p_language: locale,
  });

  if (error) {
    const msg = error.message || "";
    if (msg.startsWith("OUT_OF_STOCK")) return { ok: false, error: "stock", slug: msg.split(":")[1] };
    if (msg.includes("PRODUCT_UNAVAILABLE")) return { ok: false, error: "stock" };
    if (msg.includes("EMPTY_CART")) return { ok: false, error: "empty" };
    if (msg.includes("INVALID_PHONE")) return { ok: false, error: "validation", fields: { phone: "phone" } };
    console.error("place_order failed", error);
    return { ok: false, error: "generic" };
  }
  const row = Array.isArray(data) ? data[0] : data;
  revalidatePath("/account");
  return { ok: true, ref: row.public_ref, orderNumber: row.order_number };
}

// ---------------------------------------------------------------------------
// Reviews (always stored as "pending" — the database enforces it)
// ---------------------------------------------------------------------------
const reviewSchema = z.object({
  name: z.string().trim().min(2, "name").max(80, "name"),
  rating: z.number().int().min(1, "rating").max(5, "rating"),
  comment: z.string().trim().min(5, "comment").max(2000, "comment"),
  product_id: z.string().regex(UUID_RE).nullable().optional(),
  website: z.string().max(0).optional(), // honeypot: bots fill hidden fields
});

export type ReviewResult = { ok: true } | { ok: false; error: "validation" | "demo" | "generic"; fields?: Record<string, string> };

export async function submitReview(input: z.input<typeof reviewSchema>): Promise<ReviewResult> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    if (input.website) return { ok: true }; // silently drop spam
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] = issue.message;
    return { ok: false, error: "validation", fields };
  }
  if (!isSupabaseConfigured) return { ok: false, error: "demo" };
  const { website: _ignored, ...review } = parsed.data;
  const supabase = await createClient();
  // No .select() here: pending reviews are not publicly readable.
  const { error } = await supabase.from("reviews").insert({ ...review, product_id: review.product_id ?? null });
  if (error) {
    console.error("review insert failed", error);
    return { ok: false, error: "generic" };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Customer accounts
// ---------------------------------------------------------------------------
export type AuthState = { error?: string; message?: string } | undefined;

function safeNext(next: FormDataEntryValue | null, fallback: string) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/admin") ? n : fallback;
}

export async function customerSignIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: "demo" };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!z.string().email().safeParse(email).success) return { error: "email" };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "credentials" };
  const { data: profile } = await supabase.from("profiles").select("preferred_language").eq("id", data.user.id).maybeSingle();
  if (profile?.preferred_language) {
    (await cookies()).set(LANG_COOKIE, profile.preferred_language, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next"), "/account"));
}

export async function customerSignUp(_: AuthState, form: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: "demo" };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const full_name = String(form.get("full_name") ?? "").trim().slice(0, 120);
  const phone = normalizePhone(String(form.get("phone") ?? "")).slice(0, 30);
  if (!z.string().email().safeParse(email).success) return { error: "email" };
  if (password.length < 8) return { error: "password" };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name, phone } } });
  if (error) return { error: error.message.toLowerCase().includes("password") ? "password" : "generic" };
  if (!data.session) return { message: "checkEmail" };
  revalidatePath("/", "layout");
  redirect("/account");
}

export async function customerSignOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfile(_: AuthState, form: FormData): Promise<AuthState> {
  const user = await getUser();
  if (!user) return { error: "generic" };
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  if (phone && !PHONE_RE.test(phone)) return { error: "phone" };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: String(form.get("full_name") ?? "").trim().slice(0, 120),
      phone,
      city: String(form.get("city") ?? "").trim().slice(0, 80),
      address: String(form.get("address") ?? "").trim().slice(0, 400),
    })
    .eq("id", user.id);
  if (error) return { error: "generic" };
  revalidatePath("/account");
  return { message: "saved" };
}
