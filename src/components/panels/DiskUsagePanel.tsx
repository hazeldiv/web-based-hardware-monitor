"use client";

import { useEffect, useState } from "react";
import { generateDiskUsageMock, DiskUsage } from "@/lib/mockData";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export function DiskUsagePanel() {
  const [data, setData] = useState<DiskUsage>([]);

  useEffect(() => {
    const update = () => setData(generateDiskUsageMock());
    update();
    const interval = setInterval(update, 30000); // 30s update for disk usage
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full overflow-y-auto space-y-4 pr-2">
      {data.map((disk, i) => (
        <div key={i} className="flex flex-col space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-text-primary truncate max-w-[50%]">{disk.fs}</span>
            <span className="text-text-muted">
              <AnimatedNumber value={disk.use} format={(v) => `${v.toFixed(1)}%`} />
            </span>
          </div>
          <div className="w-full h-2 bg-bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full transition-all duration-500 ease-out" 
              style={{ 
                width: `${Math.min(100, Math.max(0, disk.use))}%`, 
                backgroundColor: disk.use > 90 ? 'var(--color-status-critical)' : disk.use > 80 ? 'var(--color-status-warn)' : 'var(--color-accent)' 
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
