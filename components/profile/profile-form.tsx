"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema } from "@/lib/validations";
import type { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAME_MAX_LENGTH = 120;

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialValues: ProfileFormValues;
  email: string;
  labels: {
    name: string;
    phone: string;
    email: string;
    submit: string;
    helper: string;
    success: string;
    error: string;
    pending: string;
  };
}

export function ProfileForm({ initialValues, email, labels }: ProfileFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      ...initialValues,
    },
  });
  const nameValue = form.watch("name") ?? "";
  const nameCharCount = nameValue.length;

  const handleSubmit = async (values: ProfileFormValues) => {
    setStatus("idle");
    setMessage(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const payload = await response.json().catch(() => null);
      form.reset({
        name: payload?.name ?? values.name,
        phone: payload?.phone ?? values.phone,
      });
      setStatus("success");
      setMessage(labels.success);
      router.refresh();
    } catch (error) {
      console.error(error);
      setStatus("error");
      setMessage(labels.error);
    }
  };

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(handleSubmit)}>
      <div className="space-y-4 rounded-xl border p-6">
        <div>
          <label className="text-sm font-medium" htmlFor="profile-name">
            {labels.name}
          </label>
          <Input
            id="profile-name"
            maxLength={NAME_MAX_LENGTH}
            autoComplete="name"
            {...form.register("name", {
              setValueAs: (value: string) => value?.trim(),
            })}
          />
          <div className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>{form.formState.errors.name?.message}</span>
            <span>
              {nameCharCount}/{NAME_MAX_LENGTH}
            </span>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="profile-email">
            {labels.email}
          </label>
          <Input id="profile-email" value={email} disabled className="bg-muted" />
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="profile-phone">
            {labels.phone}
          </label>
          <Input
            id="profile-phone"
            placeholder="+48 600 000 000"
            autoComplete="tel"
            {...form.register("phone", {
              setValueAs: (value: string) => (value?.trim() ? value.trim() : undefined),
            })}
          />
          {form.formState.errors.phone && <p className="mt-1 text-xs text-destructive">{form.formState.errors.phone.message}</p>}
        </div>
        <p className="text-sm text-muted-foreground">{labels.helper}</p>
        {message && (
          <p
            className={cn(
              "text-sm",
              status === "success" && "text-emerald-600",
              status === "error" && "text-destructive"
            )}
          >
            {message}
          </p>
        )}
        <div className="flex items-center justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? labels.pending : labels.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
