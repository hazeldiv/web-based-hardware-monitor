import { NextResponse } from "next/server";
import { RateLimiterMemory } from "rate-limiter-flexible";
import { verifyPassword, verifyTotp, signAccessToken, generateRefreshToken } from "@/lib/auth";
import { storeRefreshToken } from "@/lib/db";
import * as crypto from "crypto";

// 5 attempts per 15 minutes per IP, then 1-hour lockout
const rateLimiter = new RateLimiterMemory({
  points: 5,
  duration: 15 * 60, // 15 min window
  blockDuration: 60 * 60, // 1 hour lockout
});

function getClientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

const COOKIE_OPTS = [
  "HttpOnly",
  "SameSite=Strict",
  "Path=/",
  process.env.NODE_ENV === "production" ? "Secure" : "",
].filter(Boolean).join("; ");

function setCookie(name: string, value: string, maxAge: number): string {
  return `${name}=${value}; Max-Age=${maxAge}; ${COOKIE_OPTS}`;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);

  // Rate limit check
  try {
    await rateLimiter.consume(ip);
  } catch (rl: any) {
    const retryAfter = Math.ceil(rl.msBeforeNext / 1000);
    return NextResponse.json(
      { error: "RATE_LIMITED", retryAfter },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  let body: { password?: string; totp?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const { password, totp } = body;

  if (!password || !totp) {
    return NextResponse.json({ error: "MISSING_FIELDS" }, { status: 400 });
  }

  // Validate password
  const passwordOk = await verifyPassword(password);
  if (!passwordOk) {
    return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  // Validate TOTP
  const totpOk = verifyTotp(totp);
  if (!totpOk) {
    return NextResponse.json({ error: "INVALID_TOTP" }, { status: 401 });
  }

  // Issue tokens
  const accessToken = await signAccessToken();
  const { raw: refreshRaw, hash: refreshHash, expiresAt } = generateRefreshToken();
  const refreshId = crypto.randomUUID();

  storeRefreshToken(refreshId, refreshHash, expiresAt);

  const res = NextResponse.json({ ok: true });
  res.headers.append("Set-Cookie", setCookie("access_token", accessToken, 15 * 60));
  res.headers.append("Set-Cookie", setCookie("refresh_token", refreshRaw, 7 * 24 * 60 * 60));
  return res;
}
