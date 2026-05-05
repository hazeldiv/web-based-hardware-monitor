import express from "express";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import next from "next";
import { socketAuthMiddleware } from "./src/server/socketAuth";
import { startEmitter } from "./src/server/emitter";

const PORT = parseInt(process.env.PORT ?? "3000", 10);
const dev = process.env.NODE_ENV !== "production";

async function main() {
  // ── Next.js app ─────────────────────────────────────────────────────────────
  const nextApp = next({ dev });
  const nextHandler = nextApp.getRequestHandler();
  await nextApp.prepare();
  console.log(`[server] Next.js prepared (${dev ? "dev" : "production"})`);

  // ── Express ──────────────────────────────────────────────────────────────────
  const app = express();
  const httpServer = createServer(app);

  // Parse JSON bodies for Express-level middleware (Next.js API routes handle their own)
  app.use(express.json());

  // ── Socket.io ────────────────────────────────────────────────────────────────
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: dev ? "http://localhost:3000" : false,
      credentials: true,
    },
  });

  // Apply auth middleware to every socket connection
  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    console.log(`[socket] Client connected: ${socket.id}`);
    socket.on("disconnect", (reason) => {
      console.log(`[socket] Client disconnected: ${socket.id} (${reason})`);
    });
  });

  // Start hardware metric emission
  startEmitter(io);

  // ── Delegate everything else to Next.js ──────────────────────────────────────
  app.all("/{*path}", (req, res) => {
    return nextHandler(req, res);
  });

  // ── Start listening ──────────────────────────────────────────────────────────
  httpServer.listen(PORT, "127.0.0.1", () => {
    console.log(`[server] Listening on http://127.0.0.1:${PORT}`);
  });
}

main().catch((err) => {
  console.error("[server] Fatal error:", err);
  process.exit(1);
});
