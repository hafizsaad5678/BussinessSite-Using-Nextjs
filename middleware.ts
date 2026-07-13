import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import type { SessionData } from "@/lib/auth/session";

const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: "gyzer_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
  },
};

const AUTHENTICATED_ROUTES = ["/account", "/checkout"];
const ADMIN_ROUTES = ["/admin"];
const AUTH_ROUTE = "/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const res = NextResponse.next();
  const session = await getIronSession<SessionData>(req.cookies as any, sessionOptions);
  const user = session.user;

  // Redirect to auth if accessing protected routes without session
  const needsAuth = AUTHENTICATED_ROUTES.some((r) => pathname.startsWith(r));
  const needsAdmin = ADMIN_ROUTES.some((r) => pathname.startsWith(r));

  if (needsAdmin) {
    if (!user) {
      return NextResponse.redirect(new URL(AUTH_ROUTE, req.url));
    }
    if (user.role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (needsAuth && !user) {
    const redirectUrl = new URL(AUTH_ROUTE, req.url);
    redirectUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect logged-in users away from /auth
  if (pathname === AUTH_ROUTE && user) {
    return NextResponse.redirect(new URL("/account", req.url));
  }

  return res;
}

export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/checkout",
    "/auth",
  ],
};
