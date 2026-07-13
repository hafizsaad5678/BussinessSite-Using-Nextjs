import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Asif Brothers Premium Geysers for Pakistan",
  description: "Electric, gas, instant and solar geysers from Asif Brothers. Engineered for Pakistani homes, backed by warranty and nationwide service.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-background font-sans text-foreground antialiased selection:bg-copper/20 selection:text-foreground">
        <SiteHeader />
        <main className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
