"use client";

import { useEffect, useState, useRef } from "react";
import { generateNetworkMock } from "@/lib/mockData";
import { UPlotChart } from "@/components/charts/UPlotChart";
import { getUPlotThemeConfig, getStatusColors } from "@/lib/uplotTheme";
import uPlot from "uplot";

export function NetworkPanel() {
  const [data, setData] = useState<uPlot.AlignedData>([
    Array.from({ length: 60 }).map((_, i) => Date.now() / 1000 - (60 - i)), // Timestamps
    Array.from({ length: 60 }).fill(0) as number[], // Rx
    Array.from({ length: 60 }).fill(0) as number[], // Tx
  ]);
  
  const [current, setCurrent] = useState({ rx: 0, tx: 0 });

  useEffect(() => {
    const update = () => {
      const net = generateNetworkMock();
      setCurrent(net);
      
      setData(prev => {
        const now = Date.now() / 1000;
        const newTimestamps = [...prev[0].slice(1), now];
        const newRx = [...prev[1].slice(1), net.rx / (1024 * 1024)]; // MB/s
        const newTx = [...prev[2].slice(1), net.tx / (1024 * 1024)]; // MB/s
        return [newTimestamps, newRx, newTx];
      });
    };
    
    update();
    const interval = setInterval(update, 1000);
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
        stroke: colors.ok,
        fill: `${colors.ok}33`,
        width: 2,
      },
      {
        stroke: colors.accent,
        fill: `${colors.accent}33`,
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
              <div className="w-2 h-2 rounded-full bg-status-ok"></div> Rx (Download)
            </span>
            <span className="font-mono text-sm text-text-primary">{(current.rx / (1024*1024)).toFixed(2)} MB/s</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-accent"></div> Tx (Upload)
            </span>
            <span className="font-mono text-sm text-text-primary">{(current.tx / (1024*1024)).toFixed(2)} MB/s</span>
          </div>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <UPlotChart data={data} options={options} />
      </div>
    </div>
  );
}
