"use client";
import Link from "next/link";
import { useActionState } from "react";
import { customerSignIn, customerSignUp, type AuthState } from "@/app/actions";
import { useI18n } from "@/lib/i18n/client";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? customerSignIn : customerSignUp, undefined);
  const errors: Record<string, string> = {
    credentials: t.account.errCredentials, password: t.account.errPassword, email: t.account.errEmail,
    generic: t.checkout.errGeneric, demo: t.common.demo,
  };
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-10 text-center font-display text-4xl font-light md:text-5xl">{mode === "login" ? t.account.login : t.account.register}</h1>
      {state?.message === "checkEmail" ? (
        <p className="border border-ink p-6 text-center text-sm" role="status">{t.account.checkEmail}</p>
      ) : (
        <form action={action} className="space-y-5">
          <input type="hidden" name="next" value={next ?? ""} />
          {mode === "register" && (
            <>
              <div><label className="label" htmlFor="a-name">{t.account.fullName}</label><input id="a-name" name="full_name" className="input" autoComplete="name" required maxLength={120} /></div>
              <div><label className="label" htmlFor="a-phone">{t.account.phone}</label><input id="a-phone" name="phone" type="tel" dir="ltr" className="input" autoComplete="tel" maxLength={20} /></div>
            </>
          )}
          <div><label className="label" htmlFor="a-email">{t.account.email}</label><input id="a-email" name="email" type="email" dir="ltr" className="input" autoComplete="email" required /></div>
          <div><label className="label" htmlFor="a-pw">{t.account.password}</label><input id="a-pw" name="password" type="password" dir="ltr" className="input" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "register" ? 8 : undefined} /></div>
          {state?.error && <p className="field-error" role="alert">{errors[state.error] ?? errors.generic}</p>}
          <button className="btn w-full" disabled={pending}>{pending ? t.common.loading : mode === "login" ? t.account.loginCta : t.account.registerCta}</button>
        </form>
      )}
      <p className="mt-8 text-center text-sm text-mist-600">
        {mode === "login" ? t.account.noAccount : t.account.haveAccount}{" "}
        <Link href={mode === "login" ? `/account/register${next ? `?next=${encodeURIComponent(next)}` : ""}` : "/account/login"} className="text-ink underline underline-offset-4">
          {mode === "login" ? t.account.register : t.account.login}
        </Link>
      </p>
      <p className="mt-4 text-center text-xs text-mist-500">{t.account.guestNote}</p>
    </div>
  );
}
