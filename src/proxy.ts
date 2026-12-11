import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

const SESSION_COOKIES = ["__Secure-authjs.session-token", "authjs.session-token"];

/**
 * Network-level routing only. This is a UX convenience: real authorization is
 * enforced again inside every admin page, server action and route handler.
 */
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));
    if (!isLogin && !hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return intl(request);
}

export const config = {
  // Skip API routes, Next internals, metadata routes and static files.
  matcher: [
    "/((?!api|_next|_vercel|sitemap.xml|robots.txt|icon.svg|apple-icon.png|.*\\..*).*)",
  ],
};
