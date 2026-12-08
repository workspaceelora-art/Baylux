"use client";
import { useActionState } from "react";
import { updateProfile, type AuthState } from "@/app/actions";
import { useI18n } from "@/lib/i18n/client";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Pick<Profile, "full_name" | "phone" | "city" | "address" | "email"> }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState<AuthState, FormData>(updateProfile, undefined);
  return (
    <form action={action} className="space-y-5">
      <div><label className="label">{t.account.email}</label><p className="py-2 text-sm" dir="ltr">{profile.email}</p></div>
      <div><label className="label" htmlFor="p-name">{t.account.fullName}</label><input id="p-name" name="full_name" defaultValue={profile.full_name ?? ""} className="input" maxLength={120} /></div>
      <div><label className="label" htmlFor="p-phone">{t.account.phone}</label><input id="p-phone" name="phone" type="tel" dir="ltr" defaultValue={profile.phone ?? ""} className="input" maxLength={20} /></div>
      <div><label className="label" htmlFor="p-city">{t.account.city}</label><input id="p-city" name="city" defaultValue={profile.city ?? ""} className="input" maxLength={80} /></div>
      <div><label className="label" htmlFor="p-address">{t.account.address}</label><input id="p-address" name="address" defaultValue={profile.address ?? ""} className="input" maxLength={400} /></div>
      {state?.error && <p className="field-error" role="alert">{state.error === "phone" ? t.checkout.errPhone : t.checkout.errGeneric}</p>}
      {state?.message && <p className="text-sm" role="status">{t.account.saved}</p>}
      <button className="btn" disabled={pending}>{pending ? t.common.loading : t.account.save}</button>
    </form>
  );
}
