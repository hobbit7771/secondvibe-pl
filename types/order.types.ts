import { Database, Json } from "./database.types";
import { Product } from "./product.types";

export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"] & {
  product_snapshot: Json & Partial<Product>;
};

export type OrderPayload = {
  email: string;
  phone: string;
  shipping_method: string;
  payment_method: string;
  shipping_cost_pln: number;
  total_pln: number;
  shipping_address: Record<string, unknown>;
  items: Array<{
    product_id: string;
    title: string;
    quantity: number;
    price_pln: number;
    size?: string;
    image?: string;
  }>;
  notes?: string;
};
