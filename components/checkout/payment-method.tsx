"use client";

import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { orderSchema } from "@/lib/validations";

type PaymentMethodValue = z.infer<typeof orderSchema>["payment_method"];

const OPTIONS: ReadonlyArray<{ value: PaymentMethodValue; label: string }> = [
	{ value: "cash_on_delivery", label: "Płatność przy odbiorze" },
	{ value: "online", label: "Płatność online" },
];

export function PaymentMethod({ form }: { form: UseFormReturn<z.infer<typeof orderSchema>> }) {
	const value = form.watch("payment_method");

	return (
		<section className="space-y-3 rounded-xl border p-4">
			<p className="text-sm font-semibold uppercase text-muted-foreground">Płatność</p>
			<div className="grid gap-3">
				{OPTIONS.map((option) => (
					<label key={option.value} className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 ${value === option.value ? "border-primary" : "border-border"}`}>
						<div>
							<p className="font-medium">{option.label}</p>
							{option.value === "online" && (
								<p className="text-xs text-muted-foreground">Online payments coming soon</p>
							)}
						</div>
						<input
							type="radio"
							name="payment_method"
							value={option.value}
							checked={value === option.value}
							onChange={() => form.setValue("payment_method", option.value)}
						/>
					</label>
				))}
			</div>
		</section>
	);
}
