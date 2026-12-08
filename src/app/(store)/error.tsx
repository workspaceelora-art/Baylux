"use client";
import { useI18n } from "@/lib/i18n/client";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-4xl font-light">{t.common.error}</h1>
      <button onClick={reset} className="btn-outline mt-8">{t.checkout.errGeneric.split(".")[0]}</button>
    </div>
  );
}
