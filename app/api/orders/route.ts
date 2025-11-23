import { NextResponse } from "next/server";
import { z } from "zod";
import { orderSchema } from "@/lib/validations";
import { createServiceRoleClient } from "@/lib/supabase/service-role";

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(Math.random() * 999).toString().padStart(3, "0");
  return `SV-${timestamp}-${rand}`;
}

export async function POST(request: Request) {
  let payload;

  try {
    const body = await request.json();
    payload = orderSchema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid order payload", issues: error.issues }, { status: 400 });
    }
    return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
  }

  const itemsTotal = payload.items.reduce((acc, item) => acc + item.price_pln * item.quantity, 0);
  if (itemsTotal + payload.shipping_cost_pln !== payload.total_pln) {
    return NextResponse.json({ message: "Total does not match line items" }, { status: 422 });
  }

  const supabase = createServiceRoleClient();
  const productIds = payload.items.map((item) => item.product_id);

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, status, price_pln, title")
    .in("id", productIds);

  if (productsError) {
    return NextResponse.json({ message: productsError.message }, { status: 500 });
  }

  if (!products || products.length !== productIds.length) {
    return NextResponse.json({ message: "Some products are unavailable" }, { status: 404 });
  }

  const unavailable = products.filter((product) => product.status !== "available");
  if (unavailable.length) {
    return NextResponse.json(
      { message: "Selected products are no longer available", productIds: unavailable.map((item) => item.id) },
      { status: 409 }
    );
  }

  const priceMismatch = products.filter((product) => {
    const matchingItem = payload.items.find((item) => item.product_id === product.id);
    return matchingItem?.price_pln !== product.price_pln;
  });

  if (priceMismatch.length) {
    return NextResponse.json(
      { message: "Product prices have changed", productIds: priceMismatch.map((item) => item.id) },
      { status: 409 }
    );
  }

  const paymentStatus = payload.payment_method === "online" ? "pending" : "awaiting_payment";
  const orderNumber = generateOrderNumber();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      email: payload.email,
      phone: payload.phone,
      total_pln: payload.total_pln,
      shipping_cost_pln: payload.shipping_cost_pln,
      shipping_method: payload.shipping_method,
      payment_method: payload.payment_method,
      payment_status: paymentStatus,
      status: "pending",
      shipping_address: payload.shipping_address,
      notes: payload.notes ?? null,
    })
    .select("*")
    .single();

  if (orderError || !order) {
    return NextResponse.json({ message: orderError?.message ?? "Unable to create order" }, { status: 500 });
  }

  const orderItemsPayload = payload.items.map((item) => ({
    order_id: order.id,
    product_id: item.product_id,
    product_snapshot: {
      title: item.title,
      price_pln: item.price_pln,
      quantity: item.quantity,
      size: item.size,
      image: item.image,
    },
    quantity: item.quantity,
    price_pln: item.price_pln,
  }));

  const { data: orderItems, error: orderItemsError } = await supabase
    .from("order_items")
    .insert(orderItemsPayload)
    .select("*");

  if (orderItemsError) {
    await supabase.from("orders").delete().eq("id", order.id);
    return NextResponse.json({ message: orderItemsError.message }, { status: 500 });
  }

  const { error: reserveError } = await supabase.from("products").update({ status: "reserved" }).in("id", productIds);

  if (reserveError) {
    await supabase.from("order_items").delete().eq("order_id", order.id);
    await supabase.from("orders").delete().eq("id", order.id);
    return NextResponse.json({ message: reserveError.message }, { status: 500 });
  }

  return NextResponse.json({ order, items: orderItems });
}
