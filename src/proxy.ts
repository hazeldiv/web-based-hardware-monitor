import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Routes that don't require authentication
const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/auth/refresh",
];

function getSecret(): Uint8Array {
  const val = process.env.JWT_ACCESS_SECRET;
  if (!val) throw new Error("JWT_ACCESS_SECRET is not set");
  return new TextEncoder().encode(val);
}

async function isValidToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public routes and Next.js internals
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const accessToken = req.cookies.get("access_token")?.value;

  // Try the stored access token
  if (accessToken && await isValidToken(accessToken)) {
    const res = NextResponse.next();
    res.headers.set("X-User-Verified", "true");
    return res;
  }

  // Try to silently refresh if we have a refresh cookie
  const refreshToken = req.cookies.get("refresh_token")?.value;
  if (refreshToken) {
    // Redirect to a refresh endpoint that will re-issue and redirect back
    const refreshUrl = new URL("/api/auth/refresh", req.url);
    const response = await fetch(refreshUrl.toString(), {
      method: "POST",
      headers: { cookie: req.headers.get("cookie") ?? "" },
    }).catch(() => null);

    if (response?.ok) {
      // Forward to destination and propagate new access_token cookie
      const res = NextResponse.next();
      const setCookieHeader = response.headers.get("set-cookie");
      if (setCookieHeader) res.headers.set("Set-Cookie", setCookieHeader);
      res.headers.set("X-User-Verified", "true");
      return res;
    }
  }

  // Unauthenticated — redirect pages to login, 401 for API routes
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
