"use client";
import { useActionState } from "react";
import { saveProduct } from "../actions";

type Opt = { id: number; name: string };
export type ProductFormData = {
  id?: number; name: string; slug: string; description: string; categoryId: number | null; price: number; compareAtPrice: number | null;
  colorName: string; colorHex: string; gender: string; images: string[]; videoUrl: string | null; tags: string;
  isTrending: boolean; isBestseller: boolean; isActive: boolean; collectionIds: number[]; sizes: { size: string; stock: number }[];
};

export function ProductForm({ p, categories, collections, saved }: { p: ProductFormData; categories: Opt[]; collections: Opt[]; saved?: boolean }) {
  const [state, action, pending] = useActionState(saveProduct, { error: "" });
  return (
    <form action={action} className="grid lg:grid-cols-[2fr_1fr] gap-6">
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <div className="bg-white border border-line rounded-2xl p-6 space-y-4">
        <div><label className="label">Name</label><input name="name" defaultValue={p.name} required className="input" /></div>
        <div><label className="label">URL slug (leave empty to generate)</label><input name="slug" defaultValue={p.slug} className="input" /></div>
        <div><label className="label">Description</label><textarea name="description" defaultValue={p.description} rows={6} className="input" /></div>
        <div>
          <label className="label">Images (one URL per line; first is the main photo)</label>
          <textarea name="images" defaultValue={p.images.join("\n")} rows={3} className="input font-mono text-xs" />
          <div className="flex gap-2 mt-2 flex-wrap">{p.images.map((src) => <img key={src} src={src} alt="" className="size-16 rounded object-cover border border-line" />)}</div>
          <label className="label mt-3">Upload new images <span className="font-normal text-muted">(on the live site this needs R2 turned on; otherwise paste links above)</span></label>
          <input type="file" name="uploads" accept="image/*" multiple className="text-sm" />
        </div>
        <div><label className="label">Video URL for “Watch & Shop” (optional, .mp4)</label><input name="videoUrl" defaultValue={p.videoUrl ?? ""} className="input" /></div>
        <div>
          <label className="label">Sizes and stock (one per line: SIZE=STOCK)</label>
          <textarea name="sizes" defaultValue={p.sizes.map((s) => `${s.size}=${s.stock}`).join("\n")} rows={8} className="input font-mono text-sm" />
        </div>
      </div>
      <div className="space-y-6">
        <div className="bg-white border border-line rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Price (RM)</label><input name="price" type="number" step="0.01" min="0" defaultValue={p.price ? p.price / 100 : ""} required className="input" /></div>
            <div><label className="label">Was (RM)</label><input name="compareAtPrice" type="number" step="0.01" min="0" defaultValue={p.compareAtPrice ? p.compareAtPrice / 100 : ""} className="input" /></div>
          </div>
          <div>
            <label className="label">Category</label>
            <select name="categoryId" defaultValue={p.categoryId ?? ""} className="input">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </div>
          <div>
            <label className="label">For</label>
            <select name="gender" defaultValue={p.gender} className="input">{["unisex", "men", "women", "kids"].map((g) => <option key={g}>{g}</option>)}</select>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <div><label className="label">Colour name</label><input name="colorName" defaultValue={p.colorName} className="input" /></div>
            <div><label className="label">Swatch</label><input name="colorHex" type="color" defaultValue={p.colorHex} className="h-11 w-14 rounded" /></div>
          </div>
          <div><label className="label">Search tags</label><input name="tags" defaultValue={p.tags} className="input" /></div>
        </div>
        <div className="bg-white border border-line rounded-2xl p-6 space-y-2 text-sm">
          <p className="label">Collections</p>
          {collections.map((c) => (
            <label key={c.id} className="flex gap-2 items-center"><input type="checkbox" name="collections" value={c.id} defaultChecked={p.collectionIds.includes(c.id)} /> {c.name}</label>
          ))}
          <p className="label pt-3">Show on</p>
          <label className="flex gap-2 items-center"><input type="checkbox" name="isTrending" defaultChecked={p.isTrending} /> Trending Now</label>
          <label className="flex gap-2 items-center"><input type="checkbox" name="isBestseller" defaultChecked={p.isBestseller} /> Best Sellers</label>
          <label className="flex gap-2 items-center"><input type="checkbox" name="isActive" defaultChecked={p.isActive} /> Live in store</label>
        </div>
        {state.error && <p className="text-chilli text-sm">{state.error}</p>}
        {saved && !state.error && <p className="text-leaf text-sm font-semibold">Saved.</p>}
        <button disabled={pending} className="btn btn-primary w-full">{pending ? "Saving…" : "Save product"}</button>
      </div>
    </form>
  );
}
