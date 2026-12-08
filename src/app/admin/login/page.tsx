import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getIsAdmin } from "@/lib/supabase/server";

export const metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  if (await getIsAdmin()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5">
      <div className="w-full max-w-sm bg-paper p-8 md:p-10">
        <div className="mb-10 text-center" dir="ltr">
          <p className="text-3xl tracking-[0.32em]" style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>BAYLUX</p>
          <p className="mt-1 text-[9px] tracking-[0.6em]">WATCHES</p>
          <p className="mt-6 text-[11px] uppercase tracking-wide2 text-mist-500">Administration</p>
        </div>
        <AdminLoginForm />
      </div>
    </div>
  );
}
