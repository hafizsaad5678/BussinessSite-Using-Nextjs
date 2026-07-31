import Link from "next/link";
import { ArrowRight, MessageCircle, Zap, ThumbsUp, Wrench } from "lucide-react";

const FEATURE_BULLETS = [
  { icon: Zap, text: "Instant recommendation based on your needs" },
  { icon: ThumbsUp, text: "No obligation, completely free advice" },
  { icon: Wrench, text: "Installation quote included" },
];

const STATS = [
  { value: "50K+", label: "Homes served" },
  { value: "25+", label: "Years trusted" },
  { value: "7yr", label: "Max warranty" },
];

export function HomeConsultationCta() {
  return (
    <section className="container-page pb-20">
      <div className="relative rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-[oklch(0.32_0.07_30)] to-[oklch(0.42_0.14_35)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_50%,oklch(0.55_0.15_40/0.3),transparent)]" />
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full border border-copper/10" />
        <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full border border-copper/15" />
        <div className="absolute right-8 top-8 w-24 h-24 rounded-full border border-copper/20" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-copper/50 to-transparent" />

        <div className="relative z-10 p-10 md:p-14 grid md:grid-cols-[1fr_auto] gap-10 items-center">
          <div className="space-y-6 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-copper/30 bg-copper/10 px-3.5 py-1.5 text-xs font-semibold text-copper uppercase tracking-wider">
              <MessageCircle className="h-3.5 w-3.5" />
              Free Expert Consultation
            </div>
            <h2 className="text-display text-3xl md:text-4xl text-white leading-tight">
              Not sure which geyser
              <br />
              <span className="text-copper">fits your home?</span>
            </h2>
            <p className="text-white/70 text-base leading-relaxed">
              Tell us about your household size, gas connection, and usage — we&apos;ll recommend
              the right model and quote installation.
            </p>

            <ul className="space-y-2.5">
              {FEATURE_BULLETS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-white/65">
                  <div className="h-6 w-6 rounded-full bg-copper/15 border border-copper/25 flex items-center justify-center shrink-0">
                    <Icon className="h-3.5 w-3.5 text-copper" />
                  </div>
                  {text}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md bg-copper hover:bg-copper/90 text-white px-6 py-3 text-sm font-semibold transition-all duration-200 hover:shadow-[0_8px_24px_oklch(0.36_0.14_35/0.5)] hover:-translate-y-0.5"
              >
                Talk to an expert <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/[0.06] hover:bg-white/10 text-white/80 hover:text-white px-6 py-3 text-sm font-medium transition-all duration-200"
              >
                Browse all geysers
              </Link>
            </div>
          </div>

          <div className="hidden md:flex flex-col gap-4 shrink-0">
            {STATS.map(({ value, label }) => (
              <div
                key={label}
                className="bg-white/10 border border-white/20 rounded-xl px-6 py-4 text-center min-w-[130px] hover:border-white/40 hover:bg-white/15 transition-all duration-300"
              >
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-xs text-white/70 mt-0.5 uppercase tracking-wider font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
