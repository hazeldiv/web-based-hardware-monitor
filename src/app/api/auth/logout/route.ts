import { NextResponse } from "next/server";
import { hashRefreshToken } from "@/lib/auth";
import { deleteRefreshToken } from "@/lib/db";

function getCookieValue(req: Request, name: string): string | null {
  const cookieHeader = req.headers.get("cookie") ?? "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const CLEAR_COOKIE = (name: string) =>
  `${name}=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict`;

export async function POST(req: Request) {
  const rawToken = getCookieValue(req, "refresh_token");
  if (rawToken) {
    const tokenHash = hashRefreshToken(rawToken);
    deleteRefreshToken(tokenHash);
  }

  const res = NextResponse.json({ ok: true });
  res.headers.append("Set-Cookie", CLEAR_COOKIE("access_token"));
  res.headers.append("Set-Cookie", CLEAR_COOKIE("refresh_token"));
  return res;
}
