import Image from "next/image";

/** Optimised product image. Local SVG artwork is served as-is; uploaded photos go through next/image. */
export function ProductImage({ src, alt, sizes, priority, className = "" }: { src?: string | null; alt: string; sizes: string; priority?: boolean; className?: string }) {
  if (!src) return <div className={`absolute inset-0 bg-mist-100 ${className}`} />;
  return (
    <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={src.endsWith(".svg")}
      className={`object-cover ${className}`} />
  );
}
