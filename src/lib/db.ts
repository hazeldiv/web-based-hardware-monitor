import * as path from "path";
import * as fs from "fs";

// ── Lazy-init DB — only opens when first called, never at import/build time ──

let _db: import("better-sqlite3").Database | null = null;

function getDb() {
  if (_db) return _db;

  // Dynamic require keeps better-sqlite3 out of Next.js bundler analysis
  // and prevents the DB from opening during `next build` static analysis
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Database = require("better-sqlite3");

  const DATA_DIR = path.resolve(process.cwd(), "data");
  const DB_PATH = path.join(DATA_DIR, "sessions.db");

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  _db = new Database(DB_PATH) as import("better-sqlite3").Database;
  _db.pragma("journal_mode = WAL");

  _db.exec(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      token_hash TEXT UNIQUE NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    )
  `);

  // Cleanup expired tokens every hour
  setInterval(() => {
    _db!.prepare("DELETE FROM refresh_tokens WHERE expires_at <= ?").run(Date.now());
  }, 60 * 60 * 1000);

  return _db;
}

export function storeRefreshToken(id: string, tokenHash: string, expiresAt: number) {
  getDb()
    .prepare("INSERT INTO refresh_tokens (id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(id, tokenHash, Date.now(), expiresAt);
}

export function getRefreshToken(tokenHash: string) {
  return getDb()
    .prepare("SELECT * FROM refresh_tokens WHERE token_hash = ? AND expires_at > ?")
    .get(tokenHash, Date.now()) as
    | { id: string; token_hash: string; created_at: number; expires_at: number }
    | undefined;
}

export function deleteRefreshToken(tokenHash: string) {
  getDb().prepare("DELETE FROM refresh_tokens WHERE token_hash = ?").run(tokenHash);
}

export function deleteAllRefreshTokens() {
  getDb().prepare("DELETE FROM refresh_tokens").run();
}
