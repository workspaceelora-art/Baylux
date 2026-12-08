"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteBanner, saveBanner } from "@/app/admin/actions";
import type { Banner } from "@/lib/types";
import { ImageUploader } from "./ImageUploader";
import { TranslatedInput, tri, type Tri } from "./TranslatedInput";

type Draft = { id?: string; image_url: string; title: Tri; subtitle: Tri; link: string; sort_order: number; active: boolean };

export function BannerManager({ banners }: { banners: Banner[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const open = (b?: Banner) => {
    setError(null);
    setDraft(b ? { id: b.id, image_url: b.image_url, title: tri(b.title), subtitle: tri(b.subtitle), link: b.link ?? "", sort_order: b.sort_order, active: b.active }
      : { image_url: "", title: tri(), subtitle: tri(), link: "/collections/all", sort_order: banners.length + 1, active: true });
  };
  const save = () => draft && start(async () => {
    const res = await saveBanner(draft);
    if (res.ok) { setDraft(null); router.refresh(); } else setError(res.error);
  });
  const remove = (b: Banner) => confirm("Delete this banner?") && start(async () => { await deleteBanner(b.id); router.refresh(); });

  return (
    <div className="border border-mist-200 bg-paper">
      <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4">
        <div><h2 className="text-[11px] uppercase tracking-wide2">Homepage banners</h2><p className="mt-1 text-xs text-mist-500">Hero slides. With no active banner, the default BAYLUX hero is shown.</p></div>
        <button onClick={() => open()} className="btn-outline min-h-[40px] px-4">+ Add</button>
      </div>
      {banners.length ? (
        <ul className="divide-y divide-mist-100">
          {banners.map((b) => (
            <li key={b.id} className="flex items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image_url} alt="" className="h-16 w-28 shrink-0 bg-mist-100 object-cover" />
              <div className="min-w-0 flex-1 text-sm"><p className="truncate">{b.title.fr || "(default headline)"}</p><p className="text-xs text-mist-500">{b.active ? "Active" : "Hidden"} · order {b.sort_order} · {b.link}</p></div>
              <div className="flex gap-3 text-xs"><button onClick={() => open(b)} className="underline underline-offset-4">Edit</button><button onClick={() => remove(b)} className="text-mist-500 underline underline-offset-4">Delete</button></div>
            </li>
          ))}
        </ul>
      ) : <p className="p-8 text-center text-sm text-mist-500">No banners yet — the default hero is displayed.</p>}

      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/50 p-4" onClick={() => setDraft(null)}>
          <div className="my-8 w-full max-w-xl bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-6 text-[11px] uppercase tracking-wide2">{draft.id ? "Edit banner" : "New banner"}</h3>
            <div className="space-y-5">
              <div><span className="label">Image (landscape, at least 2000px wide)</span><ImageUploader single value={draft.image_url ? [draft.image_url] : []} onChange={(v) => setDraft({ ...draft, image_url: v[0] ?? "" })} folder="banners" /></div>
              <TranslatedInput label="Headline (empty = default)" value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
              <TranslatedInput label="Subtitle (empty = default)" value={draft.subtitle} onChange={(subtitle) => setDraft({ ...draft, subtitle })} />
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2"><label className="label">Button link</label><input className="input" value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} /></div>
                <div><label className="label">Order</label><input type="number" min={0} className="input" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></div>
              </div>
              <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-black" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Active</label>
              {error && <p className="text-sm underline" role="alert">{error}</p>}
              <div className="flex gap-3"><button onClick={save} disabled={pending} className="btn flex-1">{pending ? "Saving…" : "Save banner"}</button><button onClick={() => setDraft(null)} className="btn-outline">Cancel</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
