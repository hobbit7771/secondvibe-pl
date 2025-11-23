import { NextResponse } from "next/server";
import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/constants";
import { requireAdminServiceClient } from "@/lib/admin/auth";

const querySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().min(2).max(120).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  page: z.coerce.number().int().min(1).default(1),
});

export async function GET(request: Request) {
  let admin;
  try {
    admin = await requireAdminServiceClient();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (message === "FORBIDDEN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ message }, { status: 500 });
  }

  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid query params", issues: parsed.error.issues }, { status: 400 });
  }

  const { status, search, limit, page } = parsed.data;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = admin.serviceClient
    .from("orders")
    .select(
      `*,
      order_items (
        id,
        quantity,
        price_pln,
        product_snapshot
      )`,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status) {
    query = query.eq("status", status);
  }

  if (search) {
    query = query.or(`order_number.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data: data ?? [],
    meta: {
      total: count ?? data?.length ?? 0,
      page,
      limit,
    },
  });
}
