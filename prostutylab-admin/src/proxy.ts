import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/login", "/forgot-password", "/reset-password", "/auth/confirm", "/auth/callback", "/denied", "/robots.txt"];

/**
 * Session refresh + staff gate. Anyone signed in whose profile role is not staff is sent to /denied.
 * Every server action and page re-checks the role itself.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (!data.user) {
    if (isPublic) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }

  if (!isPublic || pathname === "/login") {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    const staff = profile?.role === "moderator" || profile?.role === "admin" || profile?.role === "super_admin";
    if (!staff) {
      if (pathname === "/denied") return response;
      const url = request.nextUrl.clone();
      url.pathname = "/denied"; url.search = "";
      return NextResponse.redirect(url);
    }
    if (pathname === "/login") {
      const url = request.nextUrl.clone();
      url.pathname = "/"; url.search = "";
      return NextResponse.redirect(url);
    }
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|brand/|favicon.ico|.*\\.(?:png|jpg|svg|ico|webp)$).*)"] };
