import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { getSettings } from "@/lib/data";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.cart.title, robots: { index: false } };
}

export default async function CartPage() {
  const [{ t }, settings] = await Promise.all([getI18n(), getSettings()]);
  return (
    <div className="container-luxe py-14 md:py-20">
      <h1 className="mb-12 text-center font-display text-4xl font-light md:text-5xl">{t.cart.title}</h1>
      <CartView shippingFee={settings.shipping_fee} />
    </div>
  );
}
