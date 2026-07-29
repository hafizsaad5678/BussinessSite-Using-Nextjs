"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { submitReviewAction } from "@/app/write-review/actions";
import { FormField, FormSelect, FormTextarea } from "@/components/ui/form-field";

export function WriteReviewClient({
  products,
}: {
  products: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [form, setForm] = useState({
    customer_name: "",
    rating: 0,
    comment: "",
    product_id: products[0]?.id || "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (!form.product_id) {
      toast.error("Please select a product");
      return;
    }
    setLoading(true);

    const res = await submitReviewAction({
      productId: form.product_id,
      title: form.customer_name.trim(),
      rating: form.rating,
      body: form.comment.trim(),
    });

    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Thank you! Your review has been submitted for approval.");
    router.push("/");
  }

  return (
    <SiteLayout>
      <section className="container-page py-16 max-w-2xl">
        <div className="mb-10 text-center">
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Feedback
          </div>
          <h1 className="text-display text-4xl">Write a Review</h1>
          <p className="text-muted-foreground mt-2">
            Share your experience with our products and service.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="surface-card p-6 md:p-8 space-y-6">
          <div className="flex flex-col items-center justify-center mb-4">
            <span className="text-sm font-medium mb-3">Overall Rating</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setForm({ ...form, rating: star })}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 focus:outline-none transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= (hoverRating || form.rating)
                        ? "fill-copper text-copper"
                        : "text-muted-foreground/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <FormSelect
            label="Product"
            htmlFor="product_id"
            required
            value={form.product_id}
            onChange={(e) => setForm({ ...form, product_id: e.target.value })}
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </FormSelect>

          <FormField
            label="Your Name"
            htmlFor="customer_name"
            type="text"
            required
            placeholder="e.g. Bilal R."
            value={form.customer_name}
            onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
          />

          <FormTextarea
            label="Your Review"
            htmlFor="comment"
            required
            rows={4}
            placeholder="How was the product? How was the installation and service?"
            className="resize-none"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
          />

          <button
            disabled={loading}
            type="submit"
            className="w-full rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium transition"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
          <p className="text-center text-[10px] text-muted-foreground mt-4">
            By submitting, you agree to allow us to display this review on our website.
          </p>
        </form>
      </section>
    </SiteLayout>
  );
}
