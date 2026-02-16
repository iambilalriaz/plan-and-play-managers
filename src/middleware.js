import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Public paths — skip auth checks
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Not authenticated — redirect to login
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Not onboarded — force to onboarding (except onboarding routes themselves)
  if (
    !token.onboarded &&
    !pathname.startsWith("/onboarding") &&
    !pathname.startsWith("/api/manager/onboarding") &&
    !pathname.startsWith("/api/arena")
  ) {
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  // Already onboarded — prevent revisiting onboarding
  if (token.onboarded && pathname.startsWith("/onboarding")) {
    return NextResponse.redirect(new URL("/calendar", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
