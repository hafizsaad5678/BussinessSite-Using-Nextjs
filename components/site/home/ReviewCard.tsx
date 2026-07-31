import { ShieldCheck, Star } from "lucide-react";

type Review = { id: string; rating: number; title: string | null; body: string | null };

export function ReviewCard({ review }: { review: Review }) {
  const initial = (review.title || "C")[0].toUpperCase();
  const avatarColors = ["#5C2A0E", "#7A3519", "#8B3A1A", "#6B3010", "#4A2008"];
  const colorIdx = initial.charCodeAt(0) % avatarColors.length;

  return (
    <figure className="relative flex flex-col h-full rounded-2xl overflow-hidden group transition-all duration-500 hover:-translate-y-2">
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.92_0.01_235)] via-[oklch(0.94_0.015_40)] to-[oklch(0.96_0.01_40)]" />
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-copper to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full bg-copper/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      <div className="absolute inset-0 rounded-2xl border border-slate-200 group-hover:border-copper/40 transition-colors duration-500" />

      <div className="relative z-10 p-8 sm:p-9 flex flex-col h-full">
        <div className="flex gap-1 mb-5">
          {Array.from({ length: 5 }).map((_, k) => (
            <Star
              key={k}
              className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${
                k < review.rating ? "fill-copper text-copper" : "fill-transparent text-white/20 stroke-white/20"
              }`}
              style={{ transitionDelay: `${k * 40}ms` }}
            />
          ))}
        </div>

        <div className="absolute top-6 right-7 text-7xl text-slate-200 font-serif leading-none select-none pointer-events-none group-hover:text-copper/20 transition-colors duration-500">
          &rdquo;
        </div>

        <blockquote className="flex-1 text-slate-700 text-base sm:text-[1.05rem] leading-relaxed font-light mb-7 line-clamp-4">
          &ldquo;{review.body}&rdquo;
        </blockquote>

        <div className="w-full h-px bg-slate-200 mb-6 group-hover:bg-copper/30 transition-colors duration-500" />

        <figcaption className="flex items-center gap-3.5 mt-auto">
          <div
            className="h-11 w-11 shrink-0 rounded-full flex items-center justify-center text-white font-bold text-base shadow-inner border border-white/10"
            style={{ backgroundColor: avatarColors[colorIdx] }}
          >
            {initial}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-800 truncate">
              {review.title || "Customer"}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <ShieldCheck className="h-3 w-3 text-copper shrink-0" />
              <span className="text-[10px] uppercase tracking-widest text-copper/80 font-medium">
                Verified Buyer
              </span>
            </div>
          </div>
          <div className="ml-auto shrink-0 flex items-center gap-1 bg-copper/10 border border-copper/25 rounded-full px-2.5 py-1">
            <Star className="h-3 w-3 fill-copper text-copper" />
            <span className="text-xs font-bold text-copper">{review.rating}.0</span>
          </div>
        </figcaption>
      </div>
    </figure>
  );
}
