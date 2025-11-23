import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n";

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
});

export async function middleware(request: NextRequest) {
  const response = intlMiddleware(request);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options?: CookieOptions) {
          const cookieOptions = options ?? {};
          response.cookies.set({ name, value, ...cookieOptions });
        },
        remove(name: string, options?: CookieOptions) {
          const cookieOptions = options ?? {};
          response.cookies.set({ name, value: "", ...cookieOptions });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const locale = pathname.split("/")[1] || defaultLocale;
  const loginUrl = new URL(`/${locale}/login`, request.url);
  const homeUrl = new URL(`/${locale}`, request.url);

  const isAdminRoute = pathname.includes("/admin");
  const isModeratorRoute = pathname.includes("/moderator");

  if (isAdminRoute || isModeratorRoute) {
    if (!user) {
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (isAdminRoute && profile?.role !== "admin") {
      return NextResponse.redirect(homeUrl);
    }

    if (isModeratorRoute && !["admin", "moderator"].includes(profile?.role ?? "")) {
      return NextResponse.redirect(homeUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
