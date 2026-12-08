"use client";
import { useState } from "react";
import { ProductImage } from "./ProductImage";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
      {list.length > 1 && (
        <div className="flex gap-3 md:w-20 md:flex-col">
          {list.map((src, i) => (
            <button key={src + i} onClick={() => setActive(i)} aria-label={`${i + 1}`}
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-mist-100 transition-opacity md:w-full ${i === active ? "opacity-100 ring-1 ring-ink" : "opacity-50 hover:opacity-100"}`}>
              <ProductImage src={src} alt="" sizes="80px" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden bg-mist-100">
        {list.map((src, i) => (
          <div key={src + i} className={`absolute inset-0 transition-opacity duration-700 ease-luxe ${i === active ? "opacity-100" : "opacity-0"}`}>
            <ProductImage src={src} alt={i === 0 ? alt : ""} priority={i === 0} sizes="(min-width:1024px) 55vw, 100vw" />
          </div>
        ))}
      </div>
    </div>
  );
}
