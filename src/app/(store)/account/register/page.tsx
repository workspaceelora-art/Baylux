import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/account/AuthForm";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Register", robots: { index: false } };

export default async function RegisterPage() {
  if (await getUser()) redirect("/account");
  return <div className="container-luxe py-16 md:py-24"><AuthForm mode="register" /></div>;
}
