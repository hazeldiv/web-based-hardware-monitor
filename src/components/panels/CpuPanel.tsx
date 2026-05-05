"use client";

import { useEffect, useState } from "react";
import { generateCpuMock, CpuData } from "@/lib/mockData";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export function CpuPanel() {
  const [data, setData] = useState<CpuData>([]);
  const [totalLoad, setTotalLoad] = useState(0);

  useEffect(() => {
    const update = () => {
      const next = generateCpuMock();
      setData(next);
      setTotalLoad(next.reduce((acc, c) => acc + c.load, 0) / next.length);
    };
    
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-text-secondary">Total Load</span>
        <div className="text-3xl font-mono font-bold text-text-primary">
          <AnimatedNumber value={totalLoad} format={(v) => `${v.toFixed(1)}%`} />
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3 flex-1 mt-auto">
        {data.map(core => (
          <div key={core.core} className="flex flex-col space-y-1">
            <div className="flex justify-between text-xs text-text-muted">
              <span>C{core.core}</span>
              <AnimatedNumber value={core.load} format={(v) => `${Math.round(v)}%`} />
            </div>
            <div className="w-full h-1.5 bg-bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full transition-all duration-300 ease-out" 
                style={{ 
                  width: `${Math.min(100, Math.max(0, core.load))}%`, 
                  backgroundColor: core.load > 85 ? 'var(--color-status-critical)' : core.load > 60 ? 'var(--color-status-warn)' : 'var(--color-status-ok)' 
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
