import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "../product-form";
import { formOptions, loadProductForm } from "../data";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const p = await loadProductForm(Number((await params).id));
  if (!p) notFound();
  const o = await formOptions();
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="font-display text-3xl">{p.name}</h1>
        <Link href={`/products/${p.slug}`} className="text-sm underline">View in store →</Link>
      </div>
      <ProductForm key={JSON.stringify(p)} p={p} {...o} saved={!!(await searchParams).saved} />
    </div>
  );
}
