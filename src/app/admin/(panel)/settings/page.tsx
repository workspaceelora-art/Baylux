import { BannerManager } from "@/components/admin/BannerManager";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { PageHeader } from "@/components/admin/ui";
import { DEFAULT_SETTINGS } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Banner, Settings } from "@/lib/types";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const [{ data: settings }, { data: banners }] = await Promise.all([
    supabase.from("settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("banners").select("*").order("sort_order"),
  ]);
  const s = { ...DEFAULT_SETTINGS, ...(settings ?? {}), shipping_fee: Number(settings?.shipping_fee ?? 0) } as Settings;
  return (
    <>
      <PageHeader title="Website settings" />
      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3"><SettingsForm settings={s} /></div>
        <div className="xl:col-span-2"><BannerManager banners={(banners ?? []) as Banner[]} /></div>
      </div>
    </>
  );
}
