import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { listProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || "").trim();
  const results = q ? await listProducts({ q }) : [];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <form className="max-w-xl flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search tees, hoodies, dialogues…" className="input !rounded-full" />
        <button className="btn btn-primary">Search</button>
      </form>
      {q && <p className="mt-6 text-muted">{results.length} results for “{q}”</p>}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
        {results.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </div>
  );
}
