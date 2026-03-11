import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const role = request.cookies.get("role")?.value;
  const { pathname } = request.nextUrl;

  // Admin routes — require ADMIN or SUPERADMIN role
  if (pathname.startsWith("/admin")) {
    if (role !== "ADMIN" && role !== "SUPERADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Protected routes — require authentication (role cookie set on login)
  const protectedPaths = ["/planner", "/profile"];
  const isProtected = protectedPaths.some(p => pathname.startsWith(p));
  if (isProtected && !role) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/planner/:path*", "/profile/:path*"]
};
