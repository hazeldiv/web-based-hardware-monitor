import * as speakeasy from "speakeasy";
import * as qrcode from "qrcode";
import * as fs from "fs";
import * as path from "path";

const envPath = path.resolve(process.cwd(), ".env.local");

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
  console.log("\n🔑 Hardware Monitor — TOTP Setup\n");

  const generated = speakeasy.generateSecret({
    name: `Hardware Monitor (admin)`,
    length: 20,
  });
  const secret = generated.base32;
  const otpAuthUrl = generated.otpauth_url ?? `otpauth://totp/Hardware%20Monitor:admin?secret=${secret}&issuer=Hardware%20Monitor&algorithm=SHA1&digits=6&period=30`;

  setEnvVar(envPath, "AUTH_TOTP_SECRET", secret);

  console.log("📱 Scan this QR code with your authenticator app (Authy, Google Authenticator, etc.):\n");

  // Print QR code in terminal
  const qrText = await qrcode.toString(otpAuthUrl, { type: "terminal", small: true });
  console.log(qrText);

  console.log(`\nOr enter this secret manually: ${secret}`);
  console.log(`\nOTPAuth URL: ${otpAuthUrl}\n`);
  console.log("✅ TOTP secret saved to .env.local");
  console.log("⚠️  Test a code from your app before logging out of any existing session!\n");
}

main().catch(console.error);
