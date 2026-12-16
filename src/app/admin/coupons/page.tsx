import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { rm } from "@/lib/money";
import { createCoupon, toggleCoupon } from "../actions";

export default async function Coupons() {
  const db = await getDb();
  const rows = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.id));
  return (
    <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
      <div className="bg-white border border-line rounded-2xl p-6">
        <h1 className="font-display text-3xl mb-4">Discount codes</h1>
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-muted"><tr className="border-b border-line"><th className="py-2">Code</th><th>Discount</th><th>Min. spend</th><th>Status</th><th /></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="py-2 font-bold">{c.code}</td>
                <td>{c.kind === "percent" ? `${c.value}%` : rm(c.value)}</td>
                <td>{c.minSubtotal ? rm(c.minSubtotal) : "—"}</td>
                <td>{c.isActive ? "Active" : <span className="text-muted">Off</span>}</td>
                <td className="text-right">
                  <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><button className="text-xs underline">{c.isActive ? "Turn off" : "Turn on"}</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={createCoupon} className="bg-white border border-line rounded-2xl p-6 space-y-3 h-fit">
        <h2 className="font-display text-2xl">New code</h2>
        <div><label className="label">Code</label><input name="code" required className="input uppercase" placeholder="RAYA15" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Type</label><select name="kind" className="input"><option value="percent">% off</option><option value="fixed">RM off</option></select></div>
          <div><label className="label">Value</label><input name="value" type="number" step="0.01" required className="input" /></div>
        </div>
        <div><label className="label">Minimum spend (RM)</label><input name="minSubtotal" type="number" step="0.01" defaultValue={0} className="input" /></div>
        <button className="btn btn-primary w-full">Create code</button>
      </form>
    </div>
  );
}
