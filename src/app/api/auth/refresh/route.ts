import { NextResponse } from "next/server";
import { signAccessToken, hashRefreshToken } from "@/lib/auth";
import { getRefreshToken } from "@/lib/db";

const COOKIE_OPTS = [
  "HttpOnly",
  "SameSite=Strict",
  "Path=/",
  process.env.NODE_ENV === "production" ? "Secure" : "",
].filter(Boolean).join("; ");

function getCookieValue(req: Request, name: string): string | null {
  const cookieHeader = req.headers.get("cookie") ?? "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function POST(req: Request) {
  const rawToken = getCookieValue(req, "refresh_token");
  if (!rawToken) {
    return NextResponse.json({ error: "NO_TOKEN" }, { status: 401 });
  }

  const tokenHash = hashRefreshToken(rawToken);
  const stored = getRefreshToken(tokenHash);

  if (!stored) {
    return NextResponse.json({ error: "INVALID_TOKEN" }, { status: 401 });
  }

  const accessToken = await signAccessToken();
  const res = NextResponse.json({ ok: true });
  res.headers.append(
    "Set-Cookie",
    `access_token=${accessToken}; Max-Age=${15 * 60}; ${COOKIE_OPTS}`
  );
  return res;
}
