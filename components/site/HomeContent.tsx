import { HomeHero } from "@/components/site/home/HomeHero";
import { HomeCategoryGrid } from "@/components/site/home/HomeCategoryGrid";
import { HomeFeaturedProducts } from "@/components/site/home/HomeFeaturedProducts";
import { HomeTestimonials } from "@/components/site/home/HomeTestimonials";
import { HomeConsultationCta } from "@/components/site/home/HomeConsultationCta";

type Category = { id: string; slug: string; name: string; description?: string | null };
type Review = { id: string; rating: number; title: string | null; body: string | null };

type Props = {
  featured: any[];
  categories: Category[];
  reviews: Review[];
};

export function HomeContent({ featured, categories, reviews }: Props) {
  return (
    <>
      <HomeHero />
      <HomeCategoryGrid categories={categories} />
      <HomeFeaturedProducts featured={featured} />
      <HomeTestimonials reviews={reviews} />
      <HomeConsultationCta />
    </>
  );
}
