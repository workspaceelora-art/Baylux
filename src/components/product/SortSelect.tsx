"use client";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "../ui/Icons";

export function SortSelect({ value, category, labels }: { value: string; category?: string; labels: { sortBy: string; newest: string; priceAsc: string; priceDesc: string } }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="relative flex items-center gap-2 text-[11px] uppercase tracking-wide2">
      <span className="text-mist-500">{labels.sortBy}</span>
      <select value={value} onChange={(e) => {
          const sp = new URLSearchParams();
          if (category) sp.set("category", category);
          if (e.target.value === "newest") sp.delete("sort"); else sp.set("sort", e.target.value);
          router.push(`${pathname}${sp.toString() ? `?${sp}` : ""}`, { scroll: false });
        }}
        className="cursor-pointer appearance-none bg-transparent pe-5 uppercase tracking-wide2 outline-none">
        <option value="newest">{labels.newest}</option>
        <option value="price_asc">{labels.priceAsc}</option>
        <option value="price_desc">{labels.priceDesc}</option>
      </select>
      <ChevronDown size={12} className="pointer-events-none absolute end-0" />
    </label>
  );
}
