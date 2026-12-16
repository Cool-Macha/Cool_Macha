import Link from "next/link";
import { and, desc, eq, lte, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { rm } from "@/lib/money";
import { StatusPill } from "./ui";

export default async function Dashboard() {
  const db = await getDb();
  const { orders, variants, products } = schema;
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [stats] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} <> 'cancelled' and (${orders.paymentStatus} = 'paid' or ${orders.paymentMethod} = 'cod') and ${orders.createdAt} >= ${monthStart}), 0)::int`,
      monthOrders: sql<number>`count(*) filter (where ${orders.createdAt} >= ${monthStart} and ${orders.status} <> 'cancelled')::int`,
      toShip: sql<number>`count(*) filter (where ${orders.status} in ('confirmed', 'packed'))::int`,
      awaiting: sql<number>`count(*) filter (where ${orders.status} = 'pending')::int`,
    })
    .from(orders);
  const low = await db
    .select({ name: products.name, id: products.id, size: variants.size, stock: variants.stock })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .where(and(lte(variants.stock, 3), eq(products.isActive, true)))
    .orderBy(variants.stock)
    .limit(10);
  const recent = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ["Revenue this month", rm(stats.revenue)],
          ["Orders this month", stats.monthOrders],
          ["To pack & ship", stats.toShip],
          ["Awaiting payment", stats.awaiting],
        ].map(([l, v]) => (
          <div key={l as string} className="bg-white border border-line rounded-2xl p-5">
            <p className="text-xs text-muted font-semibold uppercase">{l}</p>
            <p className="text-3xl font-extrabold mt-1">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
        <div className="bg-white border border-line rounded-2xl p-5">
          <div className="flex justify-between mb-3"><h2 className="font-display text-2xl">Recent orders</h2><Link href="/admin/orders" className="text-sm underline">All orders</Link></div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-line">
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className="py-2"><Link href={`/admin/orders/${o.id}`} className="font-semibold underline">{o.orderNumber}</Link></td>
                  <td>{o.name}</td>
                  <td><StatusPill status={o.status} /></td>
                  <td className="text-right font-semibold">{rm(o.total)}</td>
                </tr>
              ))}
              {!recent.length && <tr><td className="py-6 text-muted">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="bg-white border border-line rounded-2xl p-5">
          <h2 className="font-display text-2xl mb-3">Low stock</h2>
          <ul className="text-sm divide-y divide-line">
            {low.map((l) => (
              <li key={`${l.id}-${l.size}`} className="py-2 flex justify-between">
                <Link href={`/admin/products/${l.id}`} className="hover:underline truncate mr-2">{l.name} ({l.size})</Link>
                <span className={`font-bold ${l.stock === 0 ? "text-chilli" : ""}`}>{l.stock}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
