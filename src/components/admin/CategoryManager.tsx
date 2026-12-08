"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { Category } from "@/lib/types";
import { TranslatedInput, tri, type Tri } from "./TranslatedInput";

type Draft = { id?: string; gender: "men" | "women"; slug: string; name: Tri; sort_order: number };

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const edit = (c?: Category, gender: "men" | "women" = "men") =>
    setDraft(c ? { id: c.id, gender: c.gender, slug: c.slug, name: tri(c.name), sort_order: c.sort_order } : { gender, slug: "", name: tri(), sort_order: categories.filter((x) => x.gender === gender).length + 1 });

  const save = () => {
    if (!draft) return;
    setError(null);
    start(async () => {
      const res = await saveCategory({ ...draft, slug: draft.slug || slugify(draft.name.en || draft.name.fr) });
      if (res.ok) { setDraft(null); router.refresh(); } else setError(res.error);
    });
  };

  const remove = (c: Category) => {
    if (!confirm(`Delete category “${c.name.fr}”? Its products stay online without a category.`)) return;
    start(async () => { const res = await deleteCategory(c.id); if (res.ok) router.refresh(); else setError(res.error); });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {(["men", "women"] as const).map((g) => (
        <div key={g} className="border border-mist-200 bg-paper">
          <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4">
            <h2 className="text-[11px] uppercase tracking-wide2">{g === "men" ? "Men's watches" : "Women's watches"}</h2>
            <button onClick={() => edit(undefined, g)} className="text-xs underline underline-offset-4">+ Add</button>
          </div>
          <ul className="divide-y divide-mist-100">
            {categories.filter((c) => c.gender === g).map((c) => (
              <li key={c.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div><p>{c.name.fr} <span className="text-mist-400">· {c.name.ar} · {c.name.en}</span></p><p className="text-xs text-mist-500">/{c.slug} · {counts[c.id] ?? 0} products · order {c.sort_order}</p></div>
                <div className="flex gap-3 text-xs"><button onClick={() => edit(c)} className="underline underline-offset-4">Edit</button><button onClick={() => remove(c)} disabled={pending} className="text-mist-500 underline underline-offset-4">Delete</button></div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={() => setDraft(null)}>
          <div className="w-full max-w-lg bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-6 text-[11px] uppercase tracking-wide2">{draft.id ? "Edit category" : "New category"}</h3>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2">
                {(["men", "women"] as const).map((g) => (
                  <button key={g} type="button" onClick={() => setDraft({ ...draft, gender: g })} className={`border py-2.5 text-[11px] uppercase tracking-wide2 ${draft.gender === g ? "border-ink bg-ink text-paper" : "border-mist-300"}`}>{g === "men" ? "Men" : "Women"}</button>
                ))}
              </div>
              <TranslatedInput label="Name" required value={draft.name} onChange={(name) => setDraft({ ...draft, name, slug: draft.id ? draft.slug : slugify(name.en || name.fr) })} />
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Slug</label><input className="input" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })} /></div>
                <div><label className="label">Display order</label><input type="number" min={0} className="input" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></div>
              </div>
              {error && <p className="text-sm underline" role="alert">{error}</p>}
              <div className="flex gap-3"><button onClick={save} disabled={pending} className="btn flex-1">{pending ? "Saving…" : "Save"}</button><button onClick={() => setDraft(null)} className="btn-outline">Cancel</button></div>
            </div>
          </div>
        </div>
      )}
      {error && !draft && <p className="text-sm underline lg:col-span-2" role="alert">{error}</p>}
    </div>
  );
}
