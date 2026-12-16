const colors: Record<string, string> = {
  pending: "bg-marigold/30",
  confirmed: "bg-blue-100",
  packed: "bg-purple-100",
  shipped: "bg-indigo-100",
  delivered: "bg-green-100",
  cancelled: "bg-red-100",
  paid: "bg-green-100",
  failed: "bg-red-100",
  refunded: "bg-gray-200",
};
export function StatusPill({ status }: { status: string }) {
  return <span className={`text-xs font-semibold rounded-full px-2.5 py-1 capitalize ${colors[status] ?? "bg-sand"}`}>{status}</span>;
}
