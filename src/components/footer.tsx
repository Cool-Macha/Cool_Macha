import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/site";
import { FacebookIcon, InstagramIcon, TiktokIcon } from "./icons";

const cols = [
  {
    title: "Shop",
    links: [
      ["T-Shirts", "/collections/t-shirts"],
      ["Oversized Tees", "/collections/oversized-tees"],
      ["Full Sleeve Tees", "/collections/full-sleeve"],
      ["Hoodies", "/collections/hoodies"],
      ["Kids Tees", "/collections/kids"],
      ["Mystery Sale", "/collections/mystery-sale"],
    ],
  },
  {
    title: "Accessories",
    links: [
      ["Posters", "/collections/posters"],
      ["Tote Bags", "/collections/tote-bags"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Contact Us", "/pages/contact"],
      ["FAQs", "/pages/faq"],
      ["Shipping", "/pages/shipping"],
      ["Returns & Exchanges", "/pages/returns"],
      ["Size Guide", "/pages/size-guide"],
      ["Track Order", "/account"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About Us", "/pages/about"],
      ["Privacy Policy", "/pages/privacy"],
      ["Terms & Conditions", "/pages/terms"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-ink text-white mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 grid gap-10 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Image src="/brand/logo-white.png" alt="Cool Macha" width={140} height={108} className="h-20 w-auto" />
          <p className="mt-4 text-sm text-white/70 max-w-xs">{site.description}</p>
          <div className="mt-5 flex gap-3">
            <a href={site.socials.tiktok} aria-label="TikTok" className="size-10 rounded-full bg-white/10 grid place-items-center hover:bg-marigold hover:text-ink"><TiktokIcon className="size-5" /></a>
            <a href={site.socials.instagram} aria-label="Instagram" className="size-10 rounded-full bg-white/10 grid place-items-center hover:bg-marigold hover:text-ink"><InstagramIcon className="size-5" /></a>
            <a href={site.socials.facebook} aria-label="Facebook" className="size-10 rounded-full bg-white/10 grid place-items-center hover:bg-marigold hover:text-ink"><FacebookIcon className="size-5" /></a>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="font-display text-lg text-marigold">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              {c.links.map(([l, h]) => (
                <li key={h}><Link href={h} className="hover:text-marigold">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-5 flex flex-col md:flex-row gap-3 items-center justify-between text-xs text-white/60">
          <p>© {new Date().getFullYear()} Cool Macha. All rights reserved.</p>
          <div className="flex flex-wrap gap-2">
            {["FPX", "DuitNow QR", "Visa", "Mastercard", "Touch 'n Go", "GrabPay", "COD"].map((m) => (
              <span key={m} className="border border-white/20 rounded px-2 py-1">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
