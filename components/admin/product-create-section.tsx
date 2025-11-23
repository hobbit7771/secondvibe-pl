"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { z } from "zod";
import { productSchema } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { ProductForm } from "@/components/admin/product-form";

type ProductFormValues = z.infer<typeof productSchema>;

type Status = "idle" | "success" | "error";

interface ProductCreateSectionProps {
  successMessage: string;
  errorMessage: string;
}

export function ProductCreateSection({ successMessage, errorMessage }: ProductCreateSectionProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const handleSubmit = async (values: ProductFormValues) => {
    setStatus("idle");
    setMessage(null);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(values),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(payload?.message ?? errorMessage);
      }

      setStatus("success");
      setMessage(successMessage);
      setResetKey((current) => current + 1);
      router.refresh();
    } catch (error) {
      const fallback = error instanceof Error ? error.message : errorMessage;
      setStatus("error");
      setMessage(fallback || errorMessage);
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <p
          className={cn(
            "rounded-xl border px-4 py-3 text-sm",
            status === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-destructive/40 bg-destructive/10 text-destructive"
          )}
        >
          {message}
        </p>
      )}
      <ProductForm key={resetKey} onSubmit={handleSubmit} />
    </div>
  );
}
