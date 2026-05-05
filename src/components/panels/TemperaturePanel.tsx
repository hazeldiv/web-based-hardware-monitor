"use client";

import { useEffect, useState } from "react";
import { generateTempMock, TempData } from "@/lib/mockData";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export function TemperaturePanel() {
  const [data, setData] = useState<TempData | null>(null);

  useEffect(() => {
    const update = () => setData(generateTempMock());
    update();
    const interval = setInterval(update, 5000); // 5s update for temps
    return () => clearInterval(interval);
  }, []);

  if (!data) return null;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-text-secondary">Package Temp</span>
        <div className="text-3xl font-mono font-bold text-text-primary">
          <AnimatedNumber value={data.main} format={(v) => `${Math.round(v)}°C`} />
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 flex-1 mt-auto">
        {data.cores.map((temp, i) => (
          <div key={i} className="flex flex-col">
            <span className="text-xs text-text-muted">C{i}</span>
            <span className={`font-mono text-sm ${temp > 85 ? 'text-status-critical' : temp > 75 ? 'text-status-warn' : 'text-text-primary'}`}>
              <AnimatedNumber value={temp} format={(v) => `${Math.round(v)}°`} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
