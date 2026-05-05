"use client";

import { useEffect, useState } from "react";
import { generateGpuMock, GpuData } from "@/lib/mockData";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export function GpuPanel() {
  const [data, setData] = useState<GpuData | null>(null);

  useEffect(() => {
    const update = () => setData(generateGpuMock());
    update();
    const interval = setInterval(update, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return null;

  const memPercent = (data.memUsed / data.memTotal) * 100;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-text-secondary">GPU Load</span>
        <div className="text-3xl font-mono font-bold text-text-primary">
          <AnimatedNumber value={data.load} format={(v) => `${Math.round(v)}%`} />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 flex-1 mt-auto">
        <div className="flex flex-col space-y-1">
          <span className="text-xs text-text-muted">Temperature</span>
          <span className={`font-mono text-lg ${data.temp > 85 ? 'text-status-critical' : data.temp > 75 ? 'text-status-warn' : 'text-text-primary'}`}>
            <AnimatedNumber value={data.temp} format={(v) => `${Math.round(v)}°C`} />
          </span>
        </div>
        <div className="flex flex-col space-y-1">
          <span className="text-xs text-text-muted">VRAM ({Math.round(memPercent)}%)</span>
          <div className="w-full h-1.5 mt-1 bg-bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-300 ease-out" 
              style={{ width: `${Math.min(100, Math.max(0, memPercent))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
