import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/app"];
const AUTH_PAGES = ["/login", "/signup", "/forgot-password"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED.some((p) => path === p || path.startsWith(p + "/"));
  if (!url || !key) {
    if (isProtected) { const u = request.nextUrl.clone(); u.pathname = "/login"; u.searchParams.set("error", "config"); return NextResponse.redirect(u); }
    return response;
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  let user = null;
  try { user = (await supabase.auth.getUser()).data.user; } catch { /* network failure: treat as signed out */ }

  if (!user && isProtected) {
    const u = request.nextUrl.clone(); u.pathname = "/login"; u.searchParams.set("next", path);
    return NextResponse.redirect(u);
  }
  if (user && AUTH_PAGES.includes(path)) {
    const u = request.nextUrl.clone(); u.pathname = "/app"; u.search = "";
    return NextResponse.redirect(u);
  }
  return response;
}
