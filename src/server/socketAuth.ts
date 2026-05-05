import type { Socket } from "socket.io";
import { verifyAccessToken } from "@/lib/auth";

/** Set of socket IDs that have been authenticated */
export const authenticatedSockets = new Set<string>();

/** Re-validation interval per socket (ms) */
const REVALIDATE_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

function parseCookies(cookieHeader: string): Record<string, string> {
  return cookieHeader.split(";").reduce((acc, pair) => {
    const [key, ...rest] = pair.trim().split("=");
    if (key) acc[key.trim()] = decodeURIComponent(rest.join("="));
    return acc;
  }, {} as Record<string, string>);
}

async function validateSocket(socket: Socket): Promise<boolean> {
  const cookieHeader = socket.handshake.headers.cookie ?? "";
  const cookies = parseCookies(cookieHeader);
  const token = cookies["access_token"];
  if (!token) return false;
  const payload = await verifyAccessToken(token);
  return payload !== null;
}

/**
 * Socket.io middleware — validates JWT from cookie on every new connection.
 * Written in Phase 2C, mounted in Phase 3/4 when Express server is running.
 */
export async function socketAuthMiddleware(
  socket: Socket,
  next: (err?: Error) => void
) {
  const valid = await validateSocket(socket);
  if (!valid) {
    return next(new Error("UNAUTHORIZED"));
  }

  authenticatedSockets.add(socket.id);

  // Re-validate every 5 minutes while connected
  const revalidateTimer = setInterval(async () => {
    const stillValid = await validateSocket(socket);
    if (!stillValid) {
      authenticatedSockets.delete(socket.id);
      socket.emit("auth:expired");
      socket.disconnect(true);
    }
  }, REVALIDATE_INTERVAL_MS);

  socket.on("disconnect", () => {
    authenticatedSockets.delete(socket.id);
    clearInterval(revalidateTimer);
  });

  next();
}
