import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerClientInstance } from "@/lib/supabase/server";
import { productRecordSchema } from "@/lib/validations";

const favoriteBodySchema = z.object({
  productId: z.string().uuid(),
});

async function getSupabaseWithUser() {
  const supabase = createServerClientInstance();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    return { response: NextResponse.json({ message: error.message }, { status: 500 }) } as const;
  }

  if (!user) {
    return { response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) } as const;
  }

  return { supabase, user } as const;
}

export async function GET() {
  const auth = await getSupabaseWithUser();
  if ("response" in auth) {
    return auth.response;
  }

  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("favorites")
    .select(
      `id,
       created_at,
       product_id,
       product:products(*)`
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const favorites = (data ?? []).map((favorite) => ({
    id: favorite.id,
    productId: favorite.product_id,
    createdAt: favorite.created_at,
    product: favorite.product ? productRecordSchema.parse(favorite.product) : null,
  }));

  return NextResponse.json(favorites);
}

export async function POST(request: Request) {
  const auth = await getSupabaseWithUser();
  if ("response" in auth) {
    return auth.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = favoriteBodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  }

  const { supabase, user } = auth;
  const { productId } = parsed.data;

  const { data: product, error: productError } = await supabase.from("products").select("id, status").eq("id", productId).maybeSingle();

  if (productError) {
    return NextResponse.json({ message: productError.message }, { status: 500 });
  }

  if (!product) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }

  if (product.status === "sold") {
    return NextResponse.json({ message: "Product already sold" }, { status: 409 });
  }

  const { error } = await supabase
    .from("favorites")
    .upsert({ user_id: user.id, product_id: productId }, { onConflict: "user_id,product_id" });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ status: "added" }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await getSupabaseWithUser();
  if ("response" in auth) {
    return auth.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = favoriteBodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  }

  const { supabase, user } = auth;
  const { productId } = parsed.data;

  const { error } = await supabase.from("favorites").delete().eq("user_id", user.id).eq("product_id", productId);

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ status: "removed" });
}
