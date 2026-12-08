export function SectionTitle({ eyebrow, title, sub, align = "center" }: { eyebrow?: string; title: string; sub?: string; align?: "center" | "start" }) {
  return (
    <div className={`mb-10 md:mb-14 ${align === "center" ? "text-center" : "text-start"}`}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-light tracking-wide md:text-[2.6rem] md:leading-tight">{title}</h2>
      {sub && <p className={`mt-4 text-sm text-mist-500 ${align === "center" ? "mx-auto" : ""} max-w-xl`}>{sub}</p>}
    </div>
  );
}
