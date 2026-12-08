"use client";
import { useActionState } from "react";
import { adminSignIn } from "@/app/admin/actions";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminSignIn, undefined);
  return (
    <form action={action} className="space-y-5">
      <div><label className="label" htmlFor="ad-email">Email</label><input id="ad-email" name="email" type="email" autoComplete="username" required className="input" /></div>
      <div><label className="label" htmlFor="ad-pw">Password</label><input id="ad-pw" name="password" type="password" autoComplete="current-password" required className="input" /></div>
      {state?.error && <p className="border border-ink bg-mist-50 px-3 py-2 text-sm" role="alert">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-xs text-mist-500">Administrator accounts are created by the owner only.</p>
    </form>
  );
}
