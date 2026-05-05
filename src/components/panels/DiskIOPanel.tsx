"use client";

import { useEffect, useState } from "react";
import { generateDiskIOMock } from "@/lib/mockData";
import { UPlotChart } from "@/components/charts/UPlotChart";
import { getUPlotThemeConfig, getStatusColors } from "@/lib/uplotTheme";
import uPlot from "uplot";

export function DiskIOPanel() {
  const [data, setData] = useState<uPlot.AlignedData>([
    Array.from({ length: 60 }).map((_, i) => Date.now() / 1000 - (60 - i)),
    Array.from({ length: 60 }).fill(0) as number[], // Read
    Array.from({ length: 60 }).fill(0) as number[], // Write
  ]);
  
  const [current, setCurrent] = useState({ read: 0, write: 0 });

  useEffect(() => {
    const update = () => {
      const io = generateDiskIOMock();
      setCurrent(io);
      
      setData(prev => {
        const now = Date.now() / 1000;
        const newTimestamps = [...prev[0].slice(1), now];
        const newRead = [...prev[1].slice(1), io.read / (1024 * 1024)]; // MB/s
        const newWrite = [...prev[2].slice(1), io.write / (1024 * 1024)]; // MB/s
        return [newTimestamps, newRead, newWrite];
      });
    };
    
    update();
    const interval = setInterval(update, 5000); // Disk IO updates slower usually, but mock 5s
    return () => clearInterval(interval);
  }, []);

  const themeConfig = getUPlotThemeConfig();
  const colors = getStatusColors();

  const options: uPlot.Options = {
    ...themeConfig,
    width: 0, 
    height: 0,
    cursor: { show: false },
    legend: { show: false },
    scales: {
      x: { time: true },
      y: { auto: true, range: [0, null as any] }
    },
    series: [
      {},
      {
        stroke: colors.warn,
        fill: `${colors.warn}33`,
        width: 2,
      },
      {
        stroke: colors.critical,
        fill: `${colors.critical}33`,
        width: 2,
      }
    ]
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-start sm:items-center justify-between mb-2 flex-col sm:flex-row gap-y-2 sm:gap-y-0">
        <div className="flex flex-col xs:flex-row xs:space-x-4 gap-y-1 xs:gap-y-0">
          <div className="flex flex-col">
            <span className="text-xs text-text-muted flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-status-warn"></div> Read
            </span>
            <span className="font-mono text-sm text-text-primary">{(current.read / (1024*1024)).toFixed(1)} MB/s</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-status-critical"></div> Write
            </span>
            <span className="font-mono text-sm text-text-primary">{(current.write / (1024*1024)).toFixed(1)} MB/s</span>
          </div>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <UPlotChart data={data} options={options} />
      </div>
    </div>
  );
}
