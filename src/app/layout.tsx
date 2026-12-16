import type { Metadata } from "next";
import "@fontsource/anton";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "./globals.css";
import { Providers } from "@/components/providers";
import { AnnouncementBar, Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { getCurrentUser } from "@/lib/auth";
import { site } from "@/lib/site";

// Every page reads live stock/prices from the database.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: `${site.name} | ${site.tagline} – Tamil Cinema Inspired Tees Malaysia`, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: "/brand/favicon.png" },
  openGraph: { siteName: site.name, locale: "en_MY", type: "website" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en-MY">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <AnnouncementBar />
          <Header user={user ? { name: user.name, role: user.role } : null} />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
