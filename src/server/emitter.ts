import type { Server as SocketIOServer } from "socket.io";
import { authenticatedSockets } from "./socketAuth";
import {
  getCpuLoad, getMemory, getNetwork,
  getCpuTemp, getDisksIO, getGpu,
  getDiskUsage, getServices,
} from "./hardware";

/** Emit only to authenticated sockets */
function emitToAuthenticated(io: SocketIOServer, event: string, data: unknown) {
  for (const socketId of authenticatedSockets) {
    io.to(socketId).emit(event, data);
  }
}

export function startEmitter(io: SocketIOServer) {
  // ── 1-second tier: CPU, Memory, Network ────────────────────────────────────
  setInterval(async () => {
    if (authenticatedSockets.size === 0) return; // Skip if nobody connected
    const [cpu, memory, network] = await Promise.all([
      getCpuLoad(),
      getMemory(),
      getNetwork(),
    ]);
    emitToAuthenticated(io, "metrics:fast", { cpu, memory, network });
  }, 1000);

  // ── 5-second tier: Temps, Disk I/O, GPU ────────────────────────────────────
  setInterval(async () => {
    if (authenticatedSockets.size === 0) return;
    const [temps, diskIO, gpu] = await Promise.all([
      getCpuTemp(),
      getDisksIO(),
      getGpu(),
    ]);
    emitToAuthenticated(io, "metrics:medium", { temps, diskIO, gpu });
  }, 5000);

  // ── 30-second tier: Disk Usage, Services ───────────────────────────────────
  setInterval(async () => {
    if (authenticatedSockets.size === 0) return;
    const [diskUsage, services] = await Promise.all([
      getDiskUsage(),
      getServices(),
    ]);
    emitToAuthenticated(io, "metrics:slow", { diskUsage, services });
  }, 30000);

  console.log("[emitter] Tiered hardware metric emission started");
}
