import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin", robots: { index: false } };

const nav = [
  ["Dashboard", "/admin"],
  ["Orders", "/admin/orders"],
  ["Products", "/admin/products"],
  ["Discount codes", "/admin/coupons"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/account/login?next=/admin");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-line pb-4">
        <span className="font-display text-2xl mr-4">Admin</span>
        {nav.map(([l, h]) => (
          <Link key={h} href={h} className="px-4 py-2 rounded-full text-sm font-semibold bg-white border border-line hover:border-ink">{l}</Link>
        ))}
        <Link href="/" className="ml-auto text-sm underline">View store →</Link>
      </div>
      {children}
    </div>
  );
}
