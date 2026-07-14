/**
 * Maps category slugs to their fallback product image URLs.
 * These are used when a product/category has no cover_image_url set.
 */
export const catImg: Record<string, string> = {
  electric: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80",
  gas:      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
  instant:  "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&q=80",
  solar:    "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80",
};
