import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Badge({ className, variant = "default", ...props }: HTMLAttributes<HTMLDivElement> & { variant?: "default" | "secondary" | "outline" | "success" | "warning" }) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        variant === "default" && "border-transparent bg-primary/10 text-primary",
        variant === "secondary" && "border-transparent bg-secondary text-secondary-foreground",
        variant === "outline" && "border-border text-foreground",
        variant === "success" && "border-transparent bg-emerald-100 text-emerald-700",
        variant === "warning" && "border-transparent bg-amber-100 text-amber-700",
        className
      )}
      {...props}
    />
  );
}
