"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { placeOrder } from "@/app/actions";
import { PHONE_RE, formatPrice, normalizePhone, tr } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { ProductImage } from "../product/ProductImage";
import { CashIcon } from "../ui/Icons";
import { useCart } from "./CartProvider";
import { useCartSync } from "./useCartSync";

type Field = "full_name" | "phone" | "city" | "address";
type Defaults = Partial<Record<Field, string>> & { email?: string | null };

export function CheckoutForm({ shippingFee, defaults }: { shippingFee: number; defaults: Defaults | null }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { items, ready, subtotal, clear } = useCart();
  const { adjusted, syncing } = useCartSync();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const messages: Record<Field, string> = { full_name: t.checkout.errName, phone: t.checkout.errPhone, city: t.checkout.errCity, address: t.checkout.errAddress };

  const validate = (v: Record<Field, string>) => {
    const e: Partial<Record<Field, string>> = {};
    if (v.full_name.trim().length < 2) e.full_name = messages.full_name;
    if (!PHONE_RE.test(normalizePhone(v.phone))) e.phone = messages.phone;
    if (v.city.trim().length < 2) e.city = messages.city;
    if (v.address.trim().length < 5) e.address = messages.address;
    return e;
  };

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setFormError(null);
    const fd = new FormData(ev.currentTarget);
    const values = Object.fromEntries((["full_name", "phone", "city", "address"] as Field[]).map((k) => [k, String(fd.get(k) ?? "")])) as Record<Field, string>;
    const e = validate(values);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`co-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    if (!items.length) return setFormError(t.checkout.errEmpty);

    start(async () => {
      const res = await placeOrder({
        ...values,
        notes: String(fd.get("notes") ?? ""),
        locale,
        items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity, color_index: i.colorIndex, variation_index: i.variationIndex })),
      });
      if (res.ok) {
        clear();
        router.push(`/order/${res.ref}`);
        return;
      }
      if (res.error === "validation") {
        setErrors(Object.fromEntries(Object.keys(res.fields).map((k) => [k, messages[k as Field]])));
      } else if (res.error === "stock") {
        setFormError(t.checkout.errStock);
        router.push("/cart");
      } else if (res.error === "empty") setFormError(t.checkout.errEmpty);
      else if (res.error === "demo") setFormError(t.common.demo);
      else setFormError(t.checkout.errGeneric);
    });
  };

  if (!ready || syncing) return <div className="skeleton h-96" />;
  if (!items.length) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-3xl font-light">{t.cart.empty}</p>
        <Link href="/collections/all" className="btn-outline mt-10">{t.cart.continue}</Link>
      </div>
    );
  }

  const input = (name: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`co-${name}`} className="label">{label} <span aria-hidden>*</span></label>
      <input id={`co-${name}`} name={name} defaultValue={defaults?.[name] ?? ""} required aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `co-${name}-err` : undefined} className="input"
        onChange={() => errors[name] && setErrors((e) => ({ ...e, [name]: undefined }))} {...props} />
      {errors[name] && <p id={`co-${name}-err`} className="field-error">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-7">
        {adjusted !== "none" && <p className="border border-ink px-4 py-3 text-sm" role="status">{adjusted === "removed" ? t.cart.unavailable : t.cart.stockLimited}</p>}
        <section>
          <h2 className="mb-2 text-[11px] uppercase tracking-luxe">{t.checkout.delivery}</h2>
          <p className="mb-6 text-xs text-mist-500">
            {defaults?.email ? <>{t.checkout.signedInAs} {defaults.email}</> : <>{t.checkout.guest} <Link href="/account/login?next=/checkout" className="underline underline-offset-4">{t.account.login}</Link></>}
          </p>
          <div className="grid gap-5">
            {input("full_name", t.checkout.fullName, { autoComplete: "name", maxLength: 120 })}
            {input("phone", t.checkout.phone, { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: t.checkout.phonePlaceholder, maxLength: 20, dir: "ltr" })}
            {input("city", t.checkout.city, { autoComplete: "address-level2", maxLength: 80 })}
            {input("address", t.checkout.address, { autoComplete: "street-address", placeholder: t.checkout.addressPlaceholder, maxLength: 400 })}
            <div>
              <label htmlFor="co-notes" className="label">{t.checkout.notes}</label>
              <textarea id="co-notes" name="notes" rows={3} maxLength={1000} className="input resize-none" />
            </div>
          </div>
        </section>
        <section>
          <h2 className="mb-5 text-[11px] uppercase tracking-luxe">{t.checkout.payment}</h2>
          <div className="flex items-start gap-4 border border-ink p-5">
            <CashIcon size={22} className="mt-0.5 shrink-0" />
            <div><p className="text-sm font-normal">{t.checkout.cod}</p><p className="mt-1 text-xs text-mist-500">{t.checkout.codText}</p></div>
          </div>
        </section>
      </div>

      <aside className="lg:col-span-5">
        <div className="bg-mist-50 p-6 md:p-8 lg:sticky lg:top-32">
          <h2 className="mb-6 text-[11px] uppercase tracking-luxe">{t.checkout.summary}</h2>
          <ul className="space-y-4">
            {items.map((i) => (
              <li key={i.key} className="flex gap-4">
                <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-mist-100">
                  <ProductImage src={i.image} alt="" sizes="64px" />
                  <span className="absolute -end-0 -top-0 flex h-5 min-w-5 items-center justify-center bg-ink px-1 text-[10px] text-paper">{i.quantity}</span>
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-display text-lg leading-tight">{tr(i.name, locale)}</p>
                  <p className="text-xs text-mist-500">{[i.colorLabel && tr(i.colorLabel, locale), i.variationLabel && tr(i.variationLabel, locale)].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="text-sm">{formatPrice(i.price * i.quantity, locale)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-3 border-t border-mist-300 pt-6 text-sm">
            <div className="flex justify-between"><dt className="text-mist-600">{t.cart.subtotal}</dt><dd>{formatPrice(subtotal, locale)}</dd></div>
            <div className="flex justify-between"><dt className="text-mist-600">{t.cart.shipping}</dt><dd>{shippingFee > 0 ? formatPrice(shippingFee, locale) : t.cart.free}</dd></div>
            <div className="flex justify-between border-t border-mist-300 pt-4 text-base"><dt className="text-[12px] uppercase tracking-wide2">{t.cart.total}</dt><dd>{formatPrice(subtotal + shippingFee, locale)}</dd></div>
          </dl>
          {formError && <p className="mt-6 border border-ink bg-paper px-4 py-3 text-sm" role="alert">{formError}</p>}
          <button type="submit" className="btn mt-6 w-full" disabled={pending}>{pending ? t.checkout.placing : t.checkout.placeOrder}</button>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-mist-500">{t.checkout.secure}</p>
        </div>
      </aside>
    </form>
  );
}
