import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toaster } from "@/components/ui/sonner";
import { SettingsProvider } from "@/components/site/SettingsProvider";
import { getSiteSettings } from "@/lib/settings";
import { BRAND } from "@/lib/config";

const title = `${BRAND.name} Premium Geysers for Pakistan`;
const description = `Electric, gas, instant and solar geysers from ${BRAND.name}. Engineered for Pakistani homes, backed by warranty and nationwide service.`;
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: title, template: `%s — ${BRAND.name}` },
  description,
  openGraph: {
    title,
    description,
    siteName: BRAND.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-background font-sans text-foreground antialiased selection:bg-copper/20 selection:text-foreground">
        <SettingsProvider settings={settings}>
          <SiteHeader />
          <main className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <Toaster />
        </SettingsProvider>
      </body>
    </html>
  );
}
