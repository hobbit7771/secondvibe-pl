import { Database } from "./database.types";

export type Product = Database["public"]["Tables"]["products"]["Row"];

export type ProductFilter = {
  gender?: Product["gender"];
  category?: Product["category"];
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  conditions?: Product["condition"][];
  search?: string;
};
