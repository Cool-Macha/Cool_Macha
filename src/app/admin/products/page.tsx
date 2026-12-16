import Link from "next/link";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { rm } from "@/lib/money";

export default async function Products() {
  const db = await getDb();
  const p = schema.products;
  const rows = await db
    .select({
      id: p.id, name: p.name, slug: p.slug, price: p.price, images: p.images, isActive: p.isActive,
      category: schema.categories.name,
      stock: sql<number>`(select coalesce(sum(stock), 0)::int from variants v where v.product_id = ${p.id})`,
    })
    .from(p)
    .leftJoin(schema.categories, eq(schema.categories.id, p.categoryId))
    .orderBy(desc(p.isActive), asc(p.id));
  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="font-display text-3xl">Products ({rows.length})</h1>
        <Link href="/admin/products/new" className="btn btn-primary">+ Add product</Link>
      </div>
      <div className="bg-white border border-line rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-muted"><tr className="border-b border-line"><th className="p-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-cream">
                <td className="p-3">
                  <Link href={`/admin/products/${r.id}`} className="flex items-center gap-3">
                    <img src={r.images[0]} alt="" className="size-12 rounded object-cover bg-sand" />
                    <span className="font-semibold underline">{r.name}</span>
                  </Link>
                </td>
                <td>{r.category}</td>
                <td>{rm(r.price)}</td>
                <td className={r.stock === 0 ? "text-chilli font-bold" : ""}>{r.stock}</td>
                <td>{r.isActive ? "Live" : <span className="text-muted">Hidden</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
