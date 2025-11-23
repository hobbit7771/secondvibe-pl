"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { orderSchema } from "@/lib/validations";
import { useCartStore } from "@/lib/store/cart-store";
import { createOrder } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SHIPPING_METHODS } from "@/lib/constants";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ShippingMethod } from "@/components/checkout/shipping-method";
import { PaymentMethod } from "@/components/checkout/payment-method";
import type { z } from "zod";
import { useRouter } from "next/navigation";
import type { AppLocale } from "@/i18n";

export function CheckoutForm({ locale }: { locale: AppLocale }) {
  const t = useTranslations("checkout");
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const router = useRouter();

  const form = useForm<z.infer<typeof orderSchema>>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      email: "",
      phone: "",
      shipping_method: "inpost_locker",
      payment_method: "cash_on_delivery",
      shipping_cost_pln: SHIPPING_METHODS.inpost_locker.price,
      total_pln: items.reduce((sum, item) => sum + item.price * item.quantity, 0) + SHIPPING_METHODS.inpost_locker.price,
      shipping_address: {
        name: "",
        phone: "",
        email: "",
        street: "",
        city: "",
        postal_code: "",
        country: "PL",
        inpost_locker_code: "",
      },
      items: items.map((item) => ({
        product_id: item.id,
        title: item.title,
        quantity: item.quantity,
        price_pln: item.price,
        image: item.image,
      })),
    },
  });

  const submit = async (values: z.infer<typeof orderSchema>) => {
    try {
      setStatus("loading");
      const response = await createOrder(values);
      clearCart();
      setStatus("success");
      const orderNumber: string | undefined = response?.order?.order_number;
      const successUrl = orderNumber ? `/${locale}/sukces?order=${orderNumber}` : `/${locale}/sukces`;
      router.push(successUrl);
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("orderSummary")}: {t("steps.confirmation")}</p>;
  }

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(submit)}>
      <div className="space-y-3">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("shippingAddress.title")}</p>
        <Input placeholder={t("shippingAddress.name") ?? ""} {...form.register("shipping_address.name")} />
        <Input placeholder={t("shippingAddress.email") ?? ""} type="email" {...form.register("email")} />
        <Input placeholder={t("shippingAddress.phone") ?? ""} {...form.register("phone")} />
        <Input placeholder={t("shippingAddress.street") ?? ""} {...form.register("shipping_address.street")} />
        <div className="grid gap-3 md:grid-cols-2">
          <Input placeholder={t("shippingAddress.city") ?? ""} {...form.register("shipping_address.city")} />
          <Input placeholder={t("shippingAddress.postalCode") ?? ""} {...form.register("shipping_address.postal_code")} />
        </div>
      </div>
      <ShippingMethod form={form} locale={locale} />
      <PaymentMethod form={form} />
      <Button type="submit" className="w-full" disabled={status === "loading"}>
        {status === "loading" ? t("processingOrder") : t("placeOrder")}
      </Button>
      {status === "success" && <p className="text-sm text-emerald-600">{t("orderSummary")}</p>}
      {status === "error" && <p className="text-sm text-red-500">Coś poszło nie tak.</p>}
    </form>
  );
}
