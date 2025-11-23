import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

export function createServerClientInstance() {
  const getStore = (): CookieStore => cookies() as unknown as CookieStore;

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return getStore().get(name)?.value;
        },
        set(name, value, options) {
          const store = getStore();
          const cookieOptions: CookieOptions = options ?? {};
          store.set({ name, value, ...cookieOptions });
        },
        remove(name, options) {
          const store = getStore();
          const cookieOptions: CookieOptions = options ?? {};
          store.set({ name, value: "", ...cookieOptions });
        },
      },
    }
  );
}
