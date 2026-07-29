import { z } from "zod";

/**
 * Runtime validation for admin write paths. These mirror the shapes already
 * used by the admin UI forms — they exist to reject malformed/out-of-range
 * values (negative price, negative stock, etc.) before they reach the
 * database, since TypeScript types alone don't protect Server Actions from
 * a client sending arbitrary JSON.
 */

const shippingZonesSchema = z
  .object({
    city: z.number().nullable().optional(),
    province: z.number().nullable().optional(),
    country: z.number().nullable().optional(),
    international: z.number().nullable().optional(),
  })
  .nullable()
  .optional();

export const saveProductSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Name is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  sku: z.string().trim().min(1, "SKU is required"),
  brand: z.string().nullable().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  shortDescription: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  pricePkr: z.coerce.number().nonnegative("Price cannot be negative"),
  discountPricePkr: z.coerce.number().nonnegative().nullable().optional(),
  stock: z.coerce.number().int().nonnegative("Stock cannot be negative"),
  lowStockThreshold: z.coerce.number().int().nonnegative(),
  capacityLiters: z.coerce.number().nonnegative().nullable().optional(),
  warrantyMonths: z.coerce.number().int().nonnegative().nullable().optional(),
  energyRating: z.string().nullable().optional(),
  coverImageUrl: z.string().nullable().optional(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  specifications: z.record(z.string(), z.string()),
  shippingZones: shippingZonesSchema,
});

export const saveCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Name is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  description: z.string().nullable().optional(),
  sortOrder: z.coerce.number().int(),
  isActive: z.boolean(),
  imageUrl: z.string().nullable().optional(),
});

export const siteSettingsSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  tagline: z.string().trim().optional().default(""),
  whatsapp: z.string().trim().optional().default(""),
  email: z.string().trim().email("Must be a valid email"),
  address: z.string().trim().optional().default(""),
  bankName: z.string().nullable().optional(),
  bankAccountName: z.string().nullable().optional(),
  bankAccountNumber: z.string().nullable().optional(),
  bankIban: z.string().nullable().optional(),
  bankBranch: z.string().nullable().optional(),
  easypaisaNumber: z.string().nullable().optional(),
  jazzcashNumber: z.string().nullable().optional(),
  mapUrl: z.string().nullable().optional(),
});
