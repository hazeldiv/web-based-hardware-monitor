import * as readline from "readline";
import * as bcrypt from "bcryptjs";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";

const envPath = path.resolve(process.cwd(), ".env.local");

function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (ans) => { rl.close(); resolve(ans); }));
}

function setEnvVar(filePath: string, key: string, value: string) {
  let content = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "";
  const regex = new RegExp(`^${key}=.*$`, "m");
  if (regex.test(content)) {
    content = content.replace(regex, `${key}=${value}`);
  } else {
    content += `\n${key}=${value}`;
  }
  fs.writeFileSync(filePath, content.trimStart());
}

async function main() {
  console.log("\n🔐 Hardware Monitor — Password Setup\n");
  const password = await prompt("Enter your dashboard password: ");
  if (!password || password.length < 8) {
    console.error("❌ Password must be at least 8 characters.");
    process.exit(1);
  }
  console.log("⏳ Hashing password (this takes a moment)...");
  const hash = await bcrypt.hash(password, 12);

  // Escape $ as \$ so Next.js env parser doesn't treat bcrypt hash segments
  // like $2b$12$ as variable expansion references
  const escapedHash = hash.replaceAll("$", "\\$");
  setEnvVar(envPath, "AUTH_PASSWORD_HASH", escapedHash);

  // Also generate JWT secrets if not present
  const existingContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf-8") : "";
  if (!existingContent.includes("JWT_ACCESS_SECRET=") || existingContent.includes("JWT_ACCESS_SECRET=\n")) {
    setEnvVar(envPath, "JWT_ACCESS_SECRET", crypto.randomBytes(64).toString("hex"));
  }
  if (!existingContent.includes("JWT_REFRESH_SECRET=") || existingContent.includes("JWT_REFRESH_SECRET=\n")) {
    setEnvVar(envPath, "JWT_REFRESH_SECRET", crypto.randomBytes(64).toString("hex"));
  }

  console.log("✅ Password hash saved to .env.local");
  console.log("✅ JWT secrets generated");
}

main().catch(console.error);
