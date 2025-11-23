import { z } from "zod";
import { CONDITIONS, PRODUCT_STATUSES, PAYMENT_METHODS } from "@/lib/constants";

export const measurementsSchema = z
  .object({
    chest: z.number().min(0).max(200).optional(),
    waist: z.number().min(0).max(200).optional(),
    length: z.number().min(0).max(300).optional(),
  })
  .partial();

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(3).max(120),
  slug: z.string().min(3).max(160),
  description: z.string().min(10).max(1024),
  price_pln: z.number().int().positive(),
  original_price_pln: z.number().int().positive().optional().nullable(),
  category: z.string().min(2),
  subcategory: z.string().optional(),
  gender: z.enum(["men", "women", "kids", "unisex"]),
  brand: z.string().optional(),
  size: z.string().optional(),
  condition: z.enum(CONDITIONS),
  status: z.enum(PRODUCT_STATUSES).default("available"),
  main_image: z.string().url(),
  images: z.array(z.string().url()).optional(),
  colors: z.array(z.string()).optional(),
  materials: z.array(z.string()).optional(),
  measurements: measurementsSchema.optional(),
});

export const productRecordSchema = productSchema.extend({
  id: z.string().uuid(),
  original_price_pln: z.number().int().positive().nullable().default(null),
  subcategory: z.string().nullable().default(null),
  brand: z.string().nullable().default(null),
  size: z.string().nullable().default(null),
  images: z.array(z.string().url()).default([]),
  colors: z.array(z.string()).default([]),
  materials: z.array(z.string()).default([]),
  measurements: measurementsSchema.nullable().default(null),
  views_count: z.number().int().nonnegative().default(0),
  favorites_count: z.number().int().nonnegative().default(0),
  created_at: z.string().datetime().nullable().default(null),
  updated_at: z.string().datetime().nullable().default(null),
});

export const shippingAddressSchema = z.object({
  name: z.string().min(3),
  phone: z.string().min(6),
  email: z.string().email(),
  street: z.string().min(3),
  city: z.string().min(2),
  postal_code: z.string().min(4),
  country: z.enum(["PL", "UA"]),
  inpost_locker_code: z.string().optional(),
});

export const orderSchema = z.object({
  id: z.string().uuid().optional(),
  email: z.string().email(),
  phone: z.string().min(6),
  shipping_cost_pln: z.number().int().nonnegative(),
  shipping_method: z.string(),
  payment_method: z.enum(PAYMENT_METHODS),
  items: z.array(
    z.object({
      product_id: z.string().uuid(),
      title: z.string(),
      price_pln: z.number().int().positive(),
      quantity: z.number().int().positive(),
      size: z.string().optional(),
      image: z.string().url().optional(),
    })
  ),
  total_pln: z.number().int().positive(),
  shipping_address: shippingAddressSchema,
  notes: z.string().max(500).optional(),
});

export const profileSchema = z.object({
  name: z.string().min(3).max(120),
  phone: z.string().min(6).max(32).optional(),
});
