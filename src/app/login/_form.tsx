"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, Loader2, Server } from "lucide-react";

type ApiError = "INVALID_CREDENTIALS" | "INVALID_TOTP" | "RATE_LIMITED" | "MISSING_FIELDS" | "INVALID_BODY" | string;

function formatRetryAfter(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";

  const [password, setPassword] = useState("");
  const [totp, setTotp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for rate limit
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (countdown > 0) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, totp }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push(nextPath);
        router.refresh();
        return;
      }

      const code: ApiError = data.error;
      if (code === "RATE_LIMITED") {
        setCountdown(data.retryAfter ?? 900);
        setError(`Too many failed attempts. Try again in ${formatRetryAfter(data.retryAfter)}.`);
      } else if (code === "INVALID_CREDENTIALS") {
        setError("Incorrect password.");
      } else if (code === "INVALID_TOTP") {
        setError("Invalid authenticator code.");
      } else {
        setError("Login failed. Please try again.");
      }
    } catch {
      setError("Network error. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-bg-primary">
      <div className="w-full max-w-md px-6">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-bg-card rounded-2xl flex items-center justify-center mb-4 shadow-lg border border-border-default">
            <Server className="w-8 h-8 text-text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Hardware Monitor</h1>
          <p className="text-text-muted mt-2 text-sm">Secure access required</p>
        </div>

        <motion.div
          animate={error ? { x: [-8, 8, -8, 8, 0] } : {}}
          transition={{ duration: 0.35 }}
          className="bg-bg-card rounded-xl p-6 border border-border-default shadow-xl"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary flex items-center gap-2">
                <Lock size={15} /> Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full bg-bg-secondary border border-border-default rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-text-secondary transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary flex items-center gap-2">
                <ShieldCheck size={15} /> Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={totp}
                onChange={(e) => setTotp(e.target.value.replace(/\D/g, ""))}
                autoComplete="one-time-code"
                className="w-full bg-bg-secondary border border-border-default rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-text-secondary transition-colors text-center text-xl tracking-[0.5em] font-mono placeholder:tracking-normal placeholder:text-sm"
                placeholder="000000"
                required
              />
            </div>

            {error && (
              <div className="text-status-critical text-sm text-center font-medium bg-status-critical/10 py-2 px-3 rounded-md">
                {countdown > 0
                  ? `Rate limited. Retry in ${formatRetryAfter(countdown)}`
                  : error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || countdown > 0}
              className="w-full bg-text-primary text-bg-primary font-semibold py-3 rounded-lg hover:opacity-80 transition-opacity flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Authenticate"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
