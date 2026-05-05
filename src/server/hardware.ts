import si from "systeminformation";

// ── Types (match mockData.ts shapes exactly) ──────────────────────────────────

export type CpuData = { core: number; load: number }[];
export type MemoryData = { used: number; free: number; total: number };
export type TempData = { main: number; cores: number[] };
export type NetworkData = { rx: number; tx: number };
export type DiskData = { read: number; write: number };
export type DiskUsage = { fs: string; used: number; size: number; use: number }[];
export type GpuData = { load: number; temp: number; memUsed: number; memTotal: number };
export type ServiceData = { name: string; loadState: string; activeState: string; subState: string }[];

// ── Collectors ────────────────────────────────────────────────────────────────

export async function getCpuLoad(): Promise<CpuData> {
  try {
    const data = await si.currentLoad();
    return data.cpus.map((cpu, i) => ({ core: i, load: cpu.load }));
  } catch {
    return [];
  }
}

export async function getCpuTemp(): Promise<TempData> {
  try {
    const data = await si.cpuTemperature();
    return {
      main: data.main ?? 0,
      cores: data.cores.length > 0 ? data.cores : [data.main ?? 0],
    };
  } catch {
    return { main: 0, cores: [] };
  }
}

export async function getMemory(): Promise<MemoryData> {
  try {
    const data = await si.mem();
    return {
      used: data.active,
      free: data.available,
      total: data.total,
    };
  } catch {
    return { used: 0, free: 0, total: 0 };
  }
}

export async function getDisksIO(): Promise<DiskData> {
  try {
    const data = await si.disksIO();
    if (!data) return { read: 0, write: 0 };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const d = data as any;
    return {
      read: (d.rIO_sec ?? d.rBytesPerSec ?? d.rMs ?? 0),
      write: (d.wIO_sec ?? d.wBytesPerSec ?? d.wMs ?? 0),
    };
  } catch {
    return { read: 0, write: 0 };
  }
}

export async function getDiskUsage(): Promise<DiskUsage> {
  try {
    const data = await si.fsSize();
    return data
      .filter((fs) => fs.size > 0)
      .map((fs) => ({
        fs: fs.mount,
        used: fs.used,
        size: fs.size,
        use: fs.use,
      }));
  } catch {
    return [];
  }
}

export async function getNetwork(): Promise<NetworkData> {
  try {
    const data = await si.networkStats();
    // Sum across all interfaces
    return {
      rx: data.reduce((sum, iface) => sum + (iface.rx_bytes ?? 0), 0),
      tx: data.reduce((sum, iface) => sum + (iface.tx_bytes ?? 0), 0),
    };
  } catch {
    return { rx: 0, tx: 0 };
  }
}

export async function getGpu(): Promise<GpuData> {
  try {
    const data = await si.graphics();
    const gpu = data.controllers[0];
    if (!gpu) return { load: 0, temp: 0, memUsed: 0, memTotal: 0 };
    return {
      load: gpu.utilizationGpu ?? 0,
      temp: gpu.temperatureGpu ?? 0,
      memUsed: (gpu.memoryUsed ?? 0) * 1024 * 1024, // MB → bytes
      memTotal: (gpu.memoryTotal ?? 0) * 1024 * 1024,
    };
  } catch {
    return { load: 0, temp: 0, memUsed: 0, memTotal: 0 };
  }
}

export async function getServices(): Promise<ServiceData> {
  try {
    // Get all services (returns array)
    const data = await si.services("*");
    return data.map((s) => ({
      name: s.name,
      loadState: s.startmode && s.startmode !== "disabled" ? "loaded" : "not-found",
      activeState: s.running ? "active" : "inactive",
      subState: s.running ? "running" : "dead",
    }));
  } catch {
    return [];
  }
}
