import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Truck, Wrench } from "lucide-react";
import { primaryButtonCls } from "@/lib/styles";

const hero = process.env.NEXT_PUBLIC_IMG_HERO || "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=1200&q=80";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page pt-12 pb-20 md:pt-20 md:pb-32 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-7 relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-copper" />
            Trusted since 1998
          </div>
          <h1 className="text-display text-5xl sm:text-6xl lg:text-7xl">
            Hot water,
            <br />
            <span className="italic text-copper">engineered</span> for Pakistan.
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg">
            From load-shedding-ready electric tanks to high-efficiency solar systems Asif
            Brothers builds geysers that survive Pakistani winters and last decades.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/shop" className={primaryButtonCls}>
              Browse the shop <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-medium text-foreground hover:bg-secondary transition"
            >
              Explore categories
            </Link>
          </div>
          <div className="flex flex-wrap gap-6 pt-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-copper" /> Up to 7-year warranty
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-copper" /> Nationwide shipping
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="h-4 w-4 text-copper" /> Authorized service
            </span>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-8 thermal-gradient blur-3xl opacity-20 rounded-full" />
          <Image
            src={hero}
            alt="Premium Asif Brothers geyser"
            width={1600}
            height={1280}
            priority
            className="relative rounded-2xl shadow-[var(--shadow-elevated)] object-cover aspect-[4/3]"
          />
        </div>
      </div>
    </section>
  );
}
