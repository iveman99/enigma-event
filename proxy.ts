import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig, isAuthConfigured } from "@/lib/supabase/config";

const AUTH_REFRESH_PREFIXES = ["/passes", "/terminal", "/events", "/partners", "/about", "/prize-pool", "/memories", "/after-event", "/enigma2"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  response.headers.set("Cache-Control", "private, no-store");
  // Route handlers own auth writes; refresh only on page requests to avoid
  // racing the callback's one-time PKCE code or an in-progress OTP request.
  const pathname = request.nextUrl.pathname;
  const shouldRefresh = pathname === "/" || AUTH_REFRESH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (shouldRefresh && isAuthConfigured()) {
    try {
      const { url, key } = getSupabaseConfig();
      const supabase = createServerClient(url, key, {
        cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 },
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(values, headers) {
            values.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
            Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
            response.headers.set("Cache-Control", "private, no-store");
          },
        },
      });
      await supabase.auth.getUser();
    } catch {
      // A provider outage must not hide the festival page. Protected API routes
      // still validate the session and fail closed before accessing any data.
    }
  }
  if (pathname.startsWith("/terminal") || pathname.startsWith("/enigma2/terminal") || pathname.startsWith("/api/organiser")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

export const config = {
  matcher: ["/", "/passes", "/terminal", "/terminal/:path*", "/events/:path*", "/partners/:path*", "/about", "/prize-pool", "/memories", "/after-event", "/enigma2/:path*", "/api/auth/:path*", "/api/registrations", "/api/passes", "/api/backup", "/api/organiser", "/api/organiser/:path*", "/api/documents", "/api/registration-settings"],
};
