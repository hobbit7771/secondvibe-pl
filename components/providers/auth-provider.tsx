"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

const SupabaseContext = createContext<ReturnType<typeof createClient> | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => createClient(), []);
  return <SupabaseContext.Provider value={client}>{children}</SupabaseContext.Provider>;
}

export function useSupabaseClient() {
  const client = useContext(SupabaseContext);
  if (!client) {
    throw new Error("useSupabaseClient must be used within <AuthProvider>");
  }
  return client;
}
