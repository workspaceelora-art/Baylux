import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { response, user, supabase } = await updateSession(request);
  const { pathname } = request.nextUrl;

  // ---- Protected admin area -------------------------------------------------
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const toLogin = () => {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url);
    };
    if (!user || !supabase) return toLogin();
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin !== true) return toLogin();
  }

  // ---- Customer area --------------------------------------------------------
  if (pathname === "/account" || pathname.startsWith("/account/orders")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/account/login";
      url.search = `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)"],
};
