import Link from "next/link";

export function Logo({ logoUrl, light = false, size = "md" }: { logoUrl?: string | null; light?: boolean; size?: "sm" | "md" | "lg" }) {
  const main = size === "lg" ? "text-4xl md:text-5xl" : size === "sm" ? "text-xl" : "text-2xl md:text-[1.7rem]";
  return (
    <Link href="/" aria-label="BAYLUX Watches" className={`inline-flex flex-col items-center leading-none ${light ? "text-paper" : "text-ink"}`} dir="ltr">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="BAYLUX Watches" className={size === "lg" ? "h-16" : "h-9 md:h-10"} />
      ) : (
        <>
          <span className={`${main} font-normal tracking-[0.32em] ps-[0.32em]`} style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>
            BAYLUX
          </span>
          <span className="mt-1.5 text-[8px] font-normal tracking-[0.62em] ps-[0.62em] md:text-[9px]" style={{ fontFamily: '"Jost", system-ui, sans-serif' }}>
            WATCHES
          </span>
        </>
      )}
    </Link>
  );
}
