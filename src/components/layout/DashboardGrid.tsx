"use client";

import { useState, useEffect } from "react";
import { Responsive, ResponsiveLayouts, useContainerWidth } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { PanelCard } from "./PanelCard";
import { CpuPanel } from "../panels/CpuPanel";
import { MemoryPanel } from "../panels/MemoryPanel";
import { TemperaturePanel } from "../panels/TemperaturePanel";
import { GpuPanel } from "../panels/GpuPanel";
import { NetworkPanel } from "../panels/NetworkPanel";
import { DiskIOPanel } from "../panels/DiskIOPanel";
import { DiskUsagePanel } from "../panels/DiskUsagePanel";
import { ServicesPanel } from "../panels/ServicesPanel";



const DEFAULT_LAYOUTS: ResponsiveLayouts = {
  lg: [
    { i: "cpu", x: 0, y: 0, w: 6, h: 3 },
    { i: "mem", x: 6, y: 0, w: 6, h: 3 },
    { i: "temp", x: 0, y: 3, w: 4, h: 3 },
    { i: "gpu", x: 4, y: 3, w: 4, h: 3 },
    { i: "net", x: 8, y: 3, w: 4, h: 3 },
    { i: "disk-io", x: 0, y: 6, w: 6, h: 3 },
    { i: "disk-use", x: 6, y: 6, w: 6, h: 3 },
    { i: "services", x: 0, y: 9, w: 12, h: 4 },
  ],
  md: [ // cols: 10
    { i: "cpu", x: 0, y: 0, w: 5, h: 3 },
    { i: "mem", x: 5, y: 0, w: 5, h: 3 },
    { i: "temp", x: 0, y: 3, w: 5, h: 3 },
    { i: "gpu", x: 5, y: 3, w: 5, h: 3 },
    { i: "net", x: 0, y: 6, w: 5, h: 3 },
    { i: "disk-io", x: 5, y: 6, w: 5, h: 3 },
    { i: "disk-use", x: 0, y: 9, w: 10, h: 3 },
    { i: "services", x: 0, y: 12, w: 10, h: 4 },
  ],
  sm: [ // cols: 6
    { i: "cpu", x: 0, y: 0, w: 6, h: 3 },
    { i: "mem", x: 0, y: 3, w: 6, h: 3 },
    { i: "temp", x: 0, y: 6, w: 3, h: 3 },
    { i: "gpu", x: 3, y: 6, w: 3, h: 3 },
    { i: "net", x: 0, y: 9, w: 6, h: 3 },
    { i: "disk-io", x: 0, y: 12, w: 6, h: 3 },
    { i: "disk-use", x: 0, y: 15, w: 6, h: 3 },
    { i: "services", x: 0, y: 18, w: 6, h: 4 },
  ],
  xs: [ // cols: 4
    { i: "cpu", x: 0, y: 0, w: 4, h: 4 },
    { i: "mem", x: 0, y: 4, w: 4, h: 3 },
    { i: "temp", x: 0, y: 7, w: 4, h: 3 },
    { i: "gpu", x: 0, y: 10, w: 4, h: 3 },
    { i: "net", x: 0, y: 13, w: 4, h: 3 },
    { i: "disk-io", x: 0, y: 16, w: 4, h: 3 },
    { i: "disk-use", x: 0, y: 19, w: 4, h: 3 },
    { i: "services", x: 0, y: 22, w: 4, h: 4 },
  ],
  xxs: [ // cols: 2
    { i: "cpu", x: 0, y: 0, w: 2, h: 4 },
    { i: "mem", x: 0, y: 4, w: 2, h: 3 },
    { i: "temp", x: 0, y: 7, w: 2, h: 3 },
    { i: "gpu", x: 0, y: 10, w: 2, h: 3 },
    { i: "net", x: 0, y: 13, w: 2, h: 3 },
    { i: "disk-io", x: 0, y: 16, w: 2, h: 3 },
    { i: "disk-use", x: 0, y: 19, w: 2, h: 3 },
    { i: "services", x: 0, y: 22, w: 2, h: 4 },
  ]
};

export function DashboardGrid({ isLocked }: { isLocked: boolean }) {
  const { containerRef, width: containerWidth } = useContainerWidth();
  const [layouts, setLayouts] = useState<ResponsiveLayouts>(DEFAULT_LAYOUTS);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedLayouts = localStorage.getItem("dashboard_layouts");
    if (savedLayouts) {
      try {
        setLayouts(JSON.parse(savedLayouts));
      } catch (e) {
        console.error("Failed to parse saved layouts", e);
      }
    }
  }, []);

  const handleLayoutChange = (currentLayout: any, allLayouts: ResponsiveLayouts) => {
    setLayouts(allLayouts);
    localStorage.setItem("dashboard_layouts", JSON.stringify(allLayouts));
  };

  if (!mounted) return null;

  return (
    <div ref={containerRef} className="w-full h-full">
      {(mounted && containerWidth > 0) && (
        <Responsive
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={100}
          width={containerWidth}
          onLayoutChange={handleLayoutChange}
          margin={[16, 16]}
          dragConfig={{ enabled: !isLocked, handle: ".panel-drag-handle" }}
          resizeConfig={{ enabled: !isLocked }}
        >
        <div key="cpu"><PanelCard title="CPU Load"><CpuPanel /></PanelCard></div>
        <div key="mem"><PanelCard title="Memory"><MemoryPanel /></PanelCard></div>
        <div key="temp"><PanelCard title="Temperatures"><TemperaturePanel /></PanelCard></div>
        <div key="gpu"><PanelCard title="GPU"><GpuPanel /></PanelCard></div>
        <div key="net"><PanelCard title="Network"><NetworkPanel /></PanelCard></div>
        <div key="disk-io"><PanelCard title="Disk I/O"><DiskIOPanel /></PanelCard></div>
        <div key="disk-use"><PanelCard title="Disk Usage"><DiskUsagePanel /></PanelCard></div>
        <div key="services"><PanelCard title="Services"><ServicesPanel /></PanelCard></div>
        </Responsive>
      )}
    </div>
  );
}
