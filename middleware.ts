import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "./app/lib/auth.config";
import { API_AUTH_PREFIX, AUTH_ROUTES, PROTECTED_ROUTES } from "./app/routes";

export const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const pathname = req.nextUrl.pathname;
  const isAuth = Boolean(req.auth);

  const isAccessingApiAuthRoute = pathname.startsWith(API_AUTH_PREFIX);
  if (isAccessingApiAuthRoute) {
    return NextResponse.next();
  }

  // Let API routes handle their own 401 JSON responses instead of redirecting to /login
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const isAccessingAuthRoute = AUTH_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  if (isAccessingAuthRoute) {
    if (isAuth) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  const isAccessingProtectedRoute = PROTECTED_ROUTES.some((route) =>
    route === "/" ? pathname === "/" : pathname.startsWith(route)
  );
  if (!isAuth && isAccessingProtectedRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
