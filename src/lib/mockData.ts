export type CpuData = { core: number; load: number }[];
export type MemoryData = { used: number; free: number; total: number };
export type TempData = { main: number; cores: number[] };
export type NetworkData = { rx: number; tx: number };
export type DiskData = { read: number; write: number };
export type DiskUsage = { fs: string; used: number; size: number; use: number }[];
export type GpuData = { load: number; temp: number; memUsed: number; memTotal: number };
export type ServiceData = { name: string; loadState: string; activeState: string; subState: string }[];

const drift = (val: number, min: number, max: number, volatility: number) => {
  const change = (Math.random() * 2 - 1) * volatility;
  return Math.max(min, Math.min(max, val + change));
};

let currentCpu = Array.from({ length: 8 }).map((_, i) => ({ core: i, load: Math.random() * 20 + 5 }));
let currentMemUsed = 8 * 1024 * 1024 * 1024; // 8GB
let currentTemp = 40;

export const generateCpuMock = (): CpuData => {
  currentCpu = currentCpu.map(c => ({
    ...c,
    load: drift(c.load, 0, 100, 15)
  }));
  return currentCpu;
};

export const generateMemMock = (): MemoryData => {
  currentMemUsed = drift(currentMemUsed, 4 * 1024**3, 28 * 1024**3, 1024**2 * 500); // 500MB drift
  return {
    used: currentMemUsed,
    free: 32 * 1024**3 - currentMemUsed,
    total: 32 * 1024**3,
  };
};

export const generateTempMock = (): TempData => {
  currentTemp = drift(currentTemp, 30, 90, 3);
  return {
    main: currentTemp,
    cores: Array.from({ length: 8 }).map(() => drift(currentTemp, currentTemp - 5, currentTemp + 5, 2))
  };
};

export const generateNetworkMock = (): NetworkData => {
  const isBurst = Math.random() > 0.8;
  return {
    rx: isBurst ? Math.random() * 50 * 1024**2 : Math.random() * 1024**2,
    tx: isBurst ? Math.random() * 10 * 1024**2 : Math.random() * 512 * 1024,
  };
};

export const generateDiskIOMock = (): DiskData => {
  const isBurst = Math.random() > 0.9;
  return {
    read: isBurst ? Math.random() * 200 * 1024**2 : 0,
    write: isBurst ? Math.random() * 50 * 1024**2 : Math.random() * 1024**2,
  };
};

export const generateDiskUsageMock = (): DiskUsage => {
  return [
    { fs: "/", used: 450 * 1024**3, size: 1000 * 1024**3, use: 45 },
    { fs: "/mnt/data", used: 2.1 * 1024**4, size: 4 * 1024**4, use: 52.5 },
    { fs: "/boot/efi", used: 50 * 1024**2, size: 500 * 1024**2, use: 10 },
  ];
};

export const generateGpuMock = (): GpuData => {
  return {
    load: drift(10, 0, 100, 5),
    temp: drift(45, 30, 85, 2),
    memUsed: 2.5 * 1024**3,
    memTotal: 8 * 1024**3,
  };
};

export const generateServicesMock = (): ServiceData => {
  const services = [
    "nginx.service", "docker.service", "sshd.service", "postgresql.service",
    "redis.service", "systemd-journald.service", "cron.service", "ufw.service",
    "fail2ban.service", "containerd.service", "cloudflared.service", "tailscaled.service"
  ];
  
  return services.map(name => {
    const isFailed = Math.random() > 0.95;
    return {
      name,
      loadState: "loaded",
      activeState: isFailed ? "failed" : "active",
      subState: isFailed ? "failed" : "running"
    };
  });
};
