import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow mb-6">404 · BAYLUX — WATCHES</p>
      <h1 className="font-display text-5xl font-light md:text-6xl">{t.common.notFoundTitle}</h1>
      <p className="mt-5 max-w-md text-sm text-mist-500">{t.common.notFoundText}</p>
      <Link href="/" className="btn mt-10">{t.common.home}</Link>
    </div>
  );
}
