import Link from "next/link";
import { desc, eq, ilike, or, and, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { rm } from "@/lib/money";
import { StatusPill } from "../ui";

const tabs = ["all", "pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const db = await getDb();
  const o = schema.orders;
  const where: SQL[] = [];
  if (sp.status && sp.status !== "all") where.push(eq(o.status, sp.status));
  if (sp.q) where.push(or(ilike(o.orderNumber, `%${sp.q}%`), ilike(o.name, `%${sp.q}%`), ilike(o.email, `%${sp.q}%`), ilike(o.phone, `%${sp.q}%`))!);
  const rows = await db.select().from(o).where(where.length ? and(...where) : undefined).orderBy(desc(o.createdAt)).limit(200);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map((t) => (
          <Link key={t} href={`/admin/orders?status=${t}`} className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase ${(sp.status ?? "all") === t ? "bg-ink text-white" : "bg-white border border-line"}`}>{t}</Link>
        ))}
        <form className="ml-auto"><input name="q" defaultValue={sp.q} placeholder="Search order, name, phone…" className="input !py-1.5 !w-64" /></form>
      </div>
      <div className="bg-white border border-line rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-muted"><tr className="border-b border-line">
            <th className="p-3">Order</th><th>Date</th><th>Customer</th><th>State</th><th>Payment</th><th>Status</th><th className="text-right p-3">Total</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-cream">
                <td className="p-3"><Link href={`/admin/orders/${r.id}`} className="font-semibold underline">{r.orderNumber}</Link></td>
                <td>{r.createdAt.toLocaleDateString("en-MY")}</td>
                <td>{r.name}<br /><span className="text-xs text-muted">{r.phone}</span></td>
                <td>{r.state}</td>
                <td>{r.paymentMethod === "cod" ? "COD" : "Online"} <StatusPill status={r.paymentStatus} /></td>
                <td><StatusPill status={r.status} /></td>
                <td className="text-right p-3 font-semibold">{rm(r.total)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="p-8 text-center text-muted">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
