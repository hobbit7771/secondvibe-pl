export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          phone: string | null;
          role: "user" | "moderator" | "admin";
          avatar_url: string | null;
          created_at: string |
            null;
          updated_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["users"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["users"]["Row"]>;
      };
      products: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          price_pln: number;
          original_price_pln: number | null;
          category: string;
          subcategory: string | null;
          gender: "men" | "women" | "kids" | "unisex";
          brand: string | null;
          size: string | null;
          condition: "new_with_tags" | "excellent" | "good" | "fair";
          status: "available" | "sold" | "reserved" | "draft";
          main_image: string;
          images: string[];
          colors: string[];
          materials: string[];
          measurements: Json | null;
          views_count: number;
          favorites_count: number;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["products"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["products"]["Row"]>;
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          email: string;
          phone: string;
          total_pln: number;
          shipping_cost_pln: number;
          status: string;
          payment_method: string;
          payment_status: string;
          shipping_method: string;
          shipping_address: Json;
          notes: string | null;
          tracking_number: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["orders"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["orders"]["Row"]>;
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_snapshot: Json;
          quantity: number;
          price_pln: number;
          created_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["order_items"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["order_items"]["Row"]>;
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["favorites"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["favorites"]["Row"]>;
      };
    };
  };
}
