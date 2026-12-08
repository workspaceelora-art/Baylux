"use client";
import { useRef, useState } from "react";
import { MEDIA_BUCKET } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 8 * 1024 * 1024;

/** Downscale large photos in the browser (max 2000px, WebP) so pages stay fast. */
async function optimise(file: File): Promise<Blob> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

export function ImageUploader({ value, onChange, folder, max = 8, single = false }: { value: string[]; onChange: (v: string[]) => void; folder: string; max?: number; single?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const urls: string[] = [];
    try {
      for (const file of Array.from(files).slice(0, single ? 1 : max - value.length)) {
        if (!ACCEPT.includes(file.type)) throw new Error(`${file.name}: use JPG, PNG, WebP or AVIF`);
        if (file.size > MAX_BYTES) throw new Error(`${file.name}: maximum 8 MB`);
        const blob = await optimise(file);
        const ext = blob.type === "image/webp" ? "webp" : file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${folder}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: blob.type || file.type, cacheControl: "31536000", upsert: false });
        if (upErr) throw new Error(upErr.message);
        urls.push(supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl);
      }
      onChange(single ? urls.slice(0, 1) : [...value, ...urls]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      if (urls.length) onChange(single ? urls.slice(0, 1) : [...value, ...urls]);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const move = (i: number, dir: -1 | 1) => {
    const next = [...value];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src + i} className="group relative h-32 w-24 overflow-hidden border border-mist-200 bg-mist-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && !single && <span className="absolute left-1 top-1 bg-ink px-1.5 py-0.5 text-[9px] uppercase text-paper">Main</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/80 text-paper opacity-100 md:opacity-0 md:group-hover:opacity-100">
              {!single && <button type="button" onClick={() => move(i, -1)} className="px-2 py-1 text-xs" aria-label="Move left">←</button>}
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="flex-1 py-1 text-[10px] uppercase">Remove</button>
              {!single && <button type="button" onClick={() => move(i, 1)} className="px-2 py-1 text-xs" aria-label="Move right">→</button>}
            </div>
          </div>
        ))}
        {(single ? value.length === 0 : value.length < max) && (
          <button type="button" onClick={() => input.current?.click()} disabled={busy}
            className="flex h-32 w-24 flex-col items-center justify-center gap-1 border border-dashed border-mist-400 text-[10px] uppercase tracking-wide2 text-mist-600 hover:border-ink hover:text-ink disabled:opacity-50">
            {busy ? "Uploading…" : (<><span className="text-2xl font-light">+</span>Add photo</>)}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept={ACCEPT.join(",")} multiple={!single} hidden onChange={(e) => upload(e.target.files)} />
      {error && <p className="mt-2 text-xs underline" role="alert">{error}</p>}
    </div>
  );
}
