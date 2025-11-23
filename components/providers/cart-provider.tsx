"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCartStore } from "@/lib/store/cart-store";

export function CartProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(() => {
    const persist = useCartStore.persist;
    if (!persist) {
      return true;
    }
    return persist.hasHydrated?.() ?? false;
  });

  useEffect(() => {
    const persist = useCartStore.persist;

    if (!persist?.onFinishHydration || !persist?.rehydrate) {
      return;
    }

    const unsubscribe = persist.onFinishHydration(() => {
      setIsReady(true);
    });

    persist.rehydrate();

    return () => {
      unsubscribe();
    };
  }, []);

  if (!isReady) {
    return null;
  }

  return <>{children}</>;
}
