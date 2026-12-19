import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, roleCanAccess, verifySessionCookieValue } from "@/lib/admin-session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const required = pathname.startsWith("/admin/gerant")
    ? "gerant"
    : pathname.startsWith("/admin/listeux")
      ? "listeux"
      : null;

  if (!required) return NextResponse.next();

  const cookieValue = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const role = await verifySessionCookieValue(cookieValue);

  if (!role || !roleCanAccess(role, required)) {
    const loginUrl = new URL("/admin", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/listeux/:path*", "/admin/gerant/:path*"],
};
