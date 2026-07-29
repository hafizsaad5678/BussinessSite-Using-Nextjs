"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { ReviewCard } from "./ReviewCard";

type Review = { id: string; rating: number; title: string | null; body: string | null };

export function HomeTestimonials({ reviews }: { reviews: Review[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", loop: false });
  const [reviewDot, setReviewDot] = useState(0);

  const onReviewSelect = useCallback(() => {
    if (!emblaApi) return;
    setReviewDot(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onReviewSelect);
    return () => { emblaApi.off("select", onReviewSelect); };
  }, [emblaApi, onReviewSelect]);

  return (
    <section className="container-page py-16 md:py-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Reviews
          </div>
          <h2 className="text-display text-3xl md:text-4xl">
            Trusted by 50,000+ Pakistani homes
          </h2>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2 bg-copper/10 border border-copper/25 rounded-full px-4 py-2">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-copper text-copper" />
              ))}
            </div>
            <span className="text-sm font-bold text-copper">5.0</span>
            <span className="text-xs text-slate-400">/ 5</span>
          </div>
          <Link
            href="/write-review"
            className="text-sm text-copper hover:underline inline-flex items-center gap-1 shrink-0"
          >
            Write a review <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="text-muted-foreground text-sm">No reviews yet.</div>
      ) : reviews.length > 3 ? (
        <div className="relative max-w-6xl mx-auto">
          <div className="overflow-hidden rounded-xl" ref={emblaRef}>
            <div className="flex gap-6 touch-pan-y">
              {reviews.map((t) => (
                <div key={t.id} className="flex-[0_0_100%] md:flex-[0_0_calc(33.333%-1rem)] min-w-0 pb-4">
                  <ReviewCard review={t} />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous review"
            className="absolute top-1/2 -left-4 md:-left-14 -translate-y-1/2 h-11 w-11 rounded-full bg-white border border-slate-200 text-copper flex items-center justify-center hover:bg-copper hover:text-white hover:border-copper transition-all duration-200 z-10 shadow-md"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next review"
            className="absolute top-1/2 -right-4 md:-right-14 -translate-y-1/2 h-11 w-11 rounded-full bg-white border border-slate-200 text-copper flex items-center justify-center hover:bg-copper hover:text-white hover:border-copper transition-all duration-200 z-10 shadow-md"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="flex justify-center gap-2 mt-8">
            {reviews.map((_, i) => (
              <button
                key={i}
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={`Go to review ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === reviewDot ? "w-6 bg-copper" : "w-1.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {reviews.map((t) => (
            <ReviewCard key={t.id} review={t} />
          ))}
        </div>
      )}
    </section>
  );
}
