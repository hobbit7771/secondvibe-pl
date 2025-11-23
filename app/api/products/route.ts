import { NextResponse } from "next/server";
import { ZodError, type z } from "zod";
import { productRecordSchema, productSchema } from "@/lib/validations";
import { createServerClientInstance } from "@/lib/supabase/server";
import { requireAdminServiceClient } from "@/lib/admin/auth";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 60;

const SORT_MAP = {
  newest: { column: "created_at", ascending: false },
  oldest: { column: "created_at", ascending: true },
  price_asc: { column: "price_pln", ascending: true },
  price_desc: { column: "price_pln", ascending: false },
} as const;

function parseNumber(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return fallback;
  return parsed;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const supabase = createServerClientInstance();

  const slug = searchParams.get("slug");
  const id = searchParams.get("id");

  if (slug || id) {
    let query = supabase.from("products").select("*").limit(1);
    if (slug) {
      query = query.eq("slug", slug);
    }
    if (id) {
      query = query.eq("id", id);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    const product = productRecordSchema.parse(data);
    return NextResponse.json(product);
  }

  const limitParam = parseNumber(searchParams.get("limit"), DEFAULT_LIMIT);
  const limit = Math.max(1, Math.min(limitParam, MAX_LIMIT));
  const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const withMeta = searchParams.get("withMeta") === "true";
  const status = searchParams.get("status") ?? "available";
  const gender = searchParams.get("gender");
  const category = searchParams.get("category");
  const subcategory = searchParams.get("subcategory");
  const search = searchParams.get("search");
  const minPrice = parseNumber(searchParams.get("minPrice"), 0);
  const maxPriceRaw = searchParams.get("maxPrice");
  const sizes = searchParams.get("sizes")?.split(",").map((value) => value.trim()).filter(Boolean);
  const conditions = searchParams.get("conditions")?.split(",").map((value) => value.trim()).filter(Boolean);
  const ids = searchParams.get("ids")?.split(",").map((value) => value.trim()).filter(Boolean);
  const sort = (searchParams.get("sort") as keyof typeof SORT_MAP | null) ?? "newest";

  let query = supabase.from("products").select("*", { count: "exact" });

  if (status) {
    query = query.eq("status", status);
  }

  if (gender) {
    query = query.eq("gender", gender);
  }

  if (category) {
    query = query.eq("category", category);
  }

  if (subcategory) {
    query = query.eq("subcategory", subcategory);
  }

  if (sizes?.length) {
    query = query.in("size", sizes);
  }

  if (conditions?.length) {
    query = query.in("condition", conditions);
  }

  if (ids?.length) {
    query = query.in("id", ids);
  }

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  if (minPrice > 0) {
    query = query.gte("price_pln", minPrice);
  }

  if (maxPriceRaw) {
    const maxPrice = parseNumber(maxPriceRaw, 0);
    if (maxPrice > 0) {
      query = query.lte("price_pln", maxPrice);
    }
  }

  const sortConfig = SORT_MAP[sort] ?? SORT_MAP.newest;

  query = query.order(sortConfig.column, { ascending: sortConfig.ascending }).range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const parsed = productRecordSchema.array().parse(data ?? []);

  if (withMeta) {
    const total = count ?? parsed.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return NextResponse.json({ data: parsed, meta: { total, page, totalPages, limit } });
  }

  return NextResponse.json(parsed);
}

export async function POST(request: Request) {
  let payload: z.infer<typeof productSchema>;

  try {
    const body = await request.json();
    payload = productSchema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ message: "Invalid product payload", issues: error.issues }, { status: 400 });
    }
    return NextResponse.json({ message: "Malformed JSON body" }, { status: 400 });
  }

  try {
    const { serviceClient } = await requireAdminServiceClient();

    const insertPayload = {
      ...payload,
      images: payload.images ?? [],
      colors: payload.colors ?? [],
      materials: payload.materials ?? [],
      measurements: payload.measurements ?? null,
    };

    const { data, error } = await serviceClient.from("products").insert(insertPayload).select("id, slug").single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({ id: data.id, slug: data.slug }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (message === "FORBIDDEN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}
