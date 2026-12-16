"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

const SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];
const PRICES = [
  ["Under RM30", "0-30"],
  ["RM30 – RM50", "30-50"],
  ["RM50 – RM100", "50-100"],
  ["Above RM100", "100-"],
];

export function SortSelect() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <select
      className="input !w-auto !py-2 !rounded-full text-sm font-semibold"
      value={sp.get("sort") ?? "featured"}
      onChange={(e) => {
        const n = new URLSearchParams(sp);
        n.set("sort", e.target.value);
        router.push(`${pathname}?${n}`);
      }}
      aria-label="Sort"
    >
      <option value="featured">Featured</option>
      <option value="bestselling">Best selling</option>
      <option value="newest">Newest</option>
      <option value="price-asc">Price: low to high</option>
      <option value="price-desc">Price: high to low</option>
    </select>
  );
}

export function Filters({ categories, showCategory }: { categories: { slug: string; name: string }[]; showCategory: boolean }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const sizes = sp.getAll("size");

  function set(key: string, value: string | null, multi = false) {
    const n = new URLSearchParams(sp);
    if (multi && value) {
      const cur = n.getAll(key);
      n.delete(key);
      (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]).forEach((v) => n.append(key, v));
    } else if (value == null || n.get(key) === value) n.delete(key);
    else n.set(key, value);
    router.push(`${pathname}?${n}`, { scroll: false });
  }
  const active = sizes.length + (sp.get("price") ? 1 : 0) + (sp.get("category") ? 1 : 0) + (sp.get("gender") ? 1 : 0);

  const panel = (
    <div className="space-y-7">
      <Group title="Size">
        <div className="grid grid-cols-4 gap-2">
          {SIZES.map((s) => (
            <button key={s} onClick={() => set("size", s, true)} className={`border-2 rounded-lg py-1.5 text-xs font-bold ${sizes.includes(s) ? "bg-ink text-white border-ink" : "border-line bg-white"}`}>
              {s}
            </button>
          ))}
        </div>
      </Group>
      <Group title="Price">
        {PRICES.map(([l, v]) => (
          <Radio key={v} label={l} checked={sp.get("price") === v} onClick={() => set("price", v)} />
        ))}
      </Group>
      {showCategory && (
        <Group title="Category">
          {categories.map((c) => (
            <Radio key={c.slug} label={c.name} checked={sp.get("category") === c.slug} onClick={() => set("category", c.slug)} />
          ))}
        </Group>
      )}
      <Group title="For">
        {[["Men", "men"], ["Women", "women"], ["Kids", "kids"]].map(([l, v]) => (
          <Radio key={v} label={l} checked={sp.get("gender") === v} onClick={() => set("gender", v)} />
        ))}
      </Group>
      {active > 0 && (
        <button onClick={() => router.push(pathname)} className="text-sm font-semibold underline">Clear all filters</button>
      )}
    </div>
  );

  return (
    <>
      <button onClick={() => setOpen(true)} className="lg:hidden btn btn-outline !py-2 !px-4">
        <SlidersHorizontal className="size-4" /> Filters {active > 0 && `(${active})`}
      </button>
      <aside className="hidden lg:block w-60 shrink-0">{panel}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85%] bg-cream p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <p className="font-display text-2xl">Filters</p>
              <button onClick={() => setOpen(false)}><X /></button>
            </div>
            {panel}
            <button onClick={() => setOpen(false)} className="btn btn-primary w-full mt-8">Show results</button>
          </div>
        </div>
      )}
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-bold uppercase text-xs tracking-wider mb-3">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function Radio({ label, checked, onClick }: { label: string; checked: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 text-sm w-full text-left">
      <span className={`size-4 rounded-full border-2 ${checked ? "border-ink bg-ink shadow-[inset_0_0_0_2px_#fff]" : "border-line bg-white"}`} />
      {label}
    </button>
  );
}
