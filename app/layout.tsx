import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toaster } from "@/components/ui/sonner";
import { SettingsProvider } from "@/components/site/SettingsProvider";
import { getSiteSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Asif Brothers Premium Geysers for Pakistan",
  description: "Electric, gas, instant and solar geysers from Asif Brothers. Engineered for Pakistani homes, backed by warranty and nationwide service.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="en">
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
