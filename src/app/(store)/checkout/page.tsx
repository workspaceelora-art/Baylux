import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getSettings } from "@/lib/data";
import { getI18n } from "@/lib/i18n/server";
import { createClient, getUser } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.checkout.title, robots: { index: false } };
}

export default async function CheckoutPage() {
  const [{ t }, settings, user] = await Promise.all([getI18n(), getSettings(), getUser()]);
  let defaults = null;
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase.from("profiles").select("full_name, phone, city, address, email").eq("id", user.id).maybeSingle();
    defaults = { full_name: data?.full_name ?? "", phone: data?.phone ?? "", city: data?.city ?? "", address: data?.address ?? "", email: data?.email ?? user.email ?? null };
  }
  return (
    <div className="container-luxe py-14 md:py-20">
      <h1 className="mb-12 text-center font-display text-4xl font-light md:text-5xl">{t.checkout.title}</h1>
      <CheckoutForm shippingFee={settings.shipping_fee} defaults={defaults} />
    </div>
  );
}
