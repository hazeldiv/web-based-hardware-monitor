"use client";

import { useEffect, useState } from "react";
import { generateMemMock, MemoryData } from "@/lib/mockData";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export function MemoryPanel() {
  const [data, setData] = useState<MemoryData | null>(null);

  useEffect(() => {
    const update = () => setData(generateMemMock());
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return null;

  const usedGb = data.used / (1024 ** 3);
  const totalGb = data.total / (1024 ** 3);
  const percent = (data.used / data.total) * 100;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-text-secondary">RAM Usage</span>
        <div className="text-3xl font-mono font-bold text-text-primary">
          <AnimatedNumber value={usedGb} format={(v) => `${v.toFixed(1)}GB`} />
        </div>
      </div>
      
      <div className="flex-1 flex flex-col justify-end space-y-2">
        <div className="flex justify-between text-xs text-text-muted">
          <span>{percent.toFixed(1)}% Used</span>
          <span>{totalGb.toFixed(1)}GB Total</span>
        </div>
        <div className="w-full h-3 bg-bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full transition-all duration-300 ease-out" 
            style={{ 
              width: `${Math.min(100, Math.max(0, percent))}%`, 
              backgroundColor: percent > 85 ? 'var(--color-status-critical)' : percent > 70 ? 'var(--color-status-warn)' : 'var(--color-accent)' 
            }}
          />
        </div>
      </div>
    </div>
  );
}
