import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // When running with custom server (server.ts), Next.js acts as middleware only
  // For pure Next.js dev (npm run dev), this is a no-op
  serverExternalPackages: ["better-sqlite3", "bcryptjs"],
};

export default nextConfig;
