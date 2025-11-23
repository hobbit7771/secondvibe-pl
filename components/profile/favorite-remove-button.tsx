"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FavoriteRemoveButtonProps {
  productId: string;
  labels: {
    remove: string;
    removing: string;
    confirm: string;
    error: string;
  };
}

export function FavoriteRemoveButton({ productId, labels }: FavoriteRemoveButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleRemove = async () => {
    const confirmed = window.confirm(labels.confirm);
    if (!confirmed) {
      return;
    }

    setIsPending(true);
    try {
      const response = await fetch("/api/favorites", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove favorite");
      }

      router.refresh();
    } catch (error) {
      console.error(error);
      alert(labels.error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      className="h-9 w-9 rounded-full bg-background/90 text-foreground shadow"
      aria-label={labels.remove}
      disabled={isPending}
      onClick={handleRemove}
    >
      {isPending ? <span className="text-[10px] font-semibold uppercase">{labels.removing}</span> : <X className="h-4 w-4" />}
    </Button>
  );
}
