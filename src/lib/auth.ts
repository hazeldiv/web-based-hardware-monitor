import * as bcrypt from "bcryptjs";
import * as speakeasy from "speakeasy";
import { SignJWT, jwtVerify } from "jose";
import * as crypto from "crypto";

// ── Secrets ─────────────────────────────────────────────────────────────────

function getSecret(key: string): Uint8Array {
  const val = process.env[key];
  if (!val) throw new Error(`Missing env var: ${key}`);
  return new TextEncoder().encode(val);
}

// ── Password ─────────────────────────────────────────────────────────────────

export async function verifyPassword(password: string): Promise<boolean> {
  const rawHash = process.env.AUTH_PASSWORD_HASH;
  if (!rawHash) return false;
  // Unescape \$ → $ (we stored it escaped so Next.js env parser leaves it intact)
  const hash = rawHash.replaceAll("\\$", "$");
  return bcrypt.compare(password, hash);
}

// ── TOTP ─────────────────────────────────────────────────────────────────────

export function verifyTotp(token: string): boolean {
  const secret = process.env.AUTH_TOTP_SECRET;
  if (!secret) return false;
  try {
    return speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token,
      window: 1, // Allow 1 step (30s) clock drift
    });
  } catch {
    return false;
  }
}

// ── JWT Access Token ──────────────────────────────────────────────────────────

const ACCESS_TOKEN_TTL = 15 * 60; // 15 minutes in seconds

export async function signAccessToken(): Promise<string> {
  return new SignJWT({ sub: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL}s`)
    .sign(getSecret("JWT_ACCESS_SECRET"));
}

export async function verifyAccessToken(token: string): Promise<{ sub: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret("JWT_ACCESS_SECRET"));
    return payload as { sub: string };
  } catch {
    return null;
  }
}

// ── Refresh Token ─────────────────────────────────────────────────────────────

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function generateRefreshToken(): { raw: string; hash: string; expiresAt: number } {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");
  const expiresAt = Date.now() + REFRESH_TOKEN_TTL_MS;
  return { raw, hash, expiresAt };
}

export function hashRefreshToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}
