import { z } from "zod";
import { productRecordSchema, orderSchema } from "@/lib/validations";
import { type Product, type OrderPayload } from "@/types";

const jsonHeaders = { "Content-Type": "application/json" };

const favoriteSchema = z.object({
  id: z.string().uuid(),
  productId: z.string().uuid(),
  createdAt: z.string().nullable(),
  product: productRecordSchema.nullable(),
});

export type FavoriteItem = z.infer<typeof favoriteSchema>;

export async function fetchProducts(query: Record<string, string> = {}): Promise<Product[]> {
  const params = new URLSearchParams(query);
  const res = await fetch(`/api/products?${params.toString()}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error("Failed to load products");
  }

  const payload = await res.json();
  return productRecordSchema.array().parse(payload);
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  const res = await fetch(`/api/products?slug=${slug}`, { cache: "no-store" });
  if (!res.ok) {
    return null;
  }
  const payload = await res.json();
  return productRecordSchema.parse(payload);
}

export async function createOrder(order: OrderPayload) {
  const payload = orderSchema.parse(order);
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Order failed");
  }
  return res.json();
}

export async function fetchFavorites(): Promise<FavoriteItem[]> {
  const res = await fetch("/api/favorites", { cache: "no-store" });

  if (res.status === 401) {
    return [];
  }

  if (!res.ok) {
    throw new Error("Failed to load favorites");
  }

  const payload = await res.json();
  return favoriteSchema.array().parse(payload);
}

export async function addFavorite(productId: string) {
  const res = await fetch("/api/favorites", {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ productId }),
  });

  if (!res.ok) {
    throw new Error("Unable to add favorite");
  }
}

export async function removeFavorite(productId: string) {
  const res = await fetch("/api/favorites", {
    method: "DELETE",
    headers: jsonHeaders,
    body: JSON.stringify({ productId }),
  });

  if (!res.ok) {
    throw new Error("Unable to remove favorite");
  }
}
