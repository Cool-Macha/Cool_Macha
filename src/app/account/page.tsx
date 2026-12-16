import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { rm } from "@/lib/money";
import { statusLabel } from "@/lib/order-view";
import { logout } from "./actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login");
  const db = await getDb();
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt));
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Vanakkam,</p>
          <h1 className="font-display text-5xl">{user.name || user.email}</h1>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && <Link href="/admin" className="btn btn-accent">Admin panel</Link>}
          <form action={logout}><button className="btn btn-outline">Log out</button></form>
        </div>
      </div>
      <h2 className="font-display text-3xl mt-12 mb-4">My orders</h2>
      {orders.length === 0 ? (
        <p className="text-muted">No orders yet. <Link href="/collections/all" className="underline">Start shopping</Link></p>
      ) : (
        <div className="bg-white border border-line rounded-2xl divide-y divide-line">
          {orders.map((o) => (
            <Link key={o.id} href={`/orders/${o.orderNumber}`} className="flex items-center justify-between p-4 hover:bg-cream">
              <div>
                <p className="font-bold">{o.orderNumber}</p>
                <p className="text-xs text-muted">{o.createdAt.toLocaleDateString("en-MY")}</p>
              </div>
              <span className="text-xs font-semibold bg-sand rounded-full px-3 py-1">{statusLabel[o.status]}</span>
              <span className="font-bold">{rm(o.total)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
