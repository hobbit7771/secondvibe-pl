"use client";

import { SHIPPING_METHODS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { z } from "zod";
import { orderSchema } from "@/lib/validations";
import type { UseFormReturn } from "react-hook-form";
import type { AppLocale } from "@/i18n";

export function ShippingMethod({ form, locale }: { form: UseFormReturn<z.infer<typeof orderSchema>>; locale: AppLocale }) {
  const value = form.watch("shipping_method");

  const handleSelect = (method: keyof typeof SHIPPING_METHODS) => {
    form.setValue("shipping_method", method);
    form.setValue("shipping_cost_pln", SHIPPING_METHODS[method].price);
    const itemsTotal = form.getValues("items").reduce((sum, item) => sum + item.price_pln * item.quantity, 0);
    form.setValue("total_pln", itemsTotal + SHIPPING_METHODS[method].price);
  };

  return (
    <section className="space-y-3 rounded-xl border p-4">
      <p className="text-sm font-semibold uppercase text-muted-foreground">Metoda dostawy</p>
      <div className="grid gap-3">
        {Object.entries(SHIPPING_METHODS).map(([method, data]) => (
          <button
            type="button"
            key={method}
            onClick={() => handleSelect(method as keyof typeof SHIPPING_METHODS)}
            className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left ${value === method ? "border-primary" : "border-border"}`}
          >
            <div>
              <p className="font-medium">{data.translations[locale] ?? data.translations.pl}</p>
              <p className="text-xs text-muted-foreground">{data.estimatedDays} dni</p>
            </div>
            <span className="text-sm font-semibold">{formatCurrency(data.price, locale)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
