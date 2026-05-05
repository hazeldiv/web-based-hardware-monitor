"use client";

import { useEffect, useRef } from "react";
import uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import { useTheme } from "@/hooks/useTheme";

interface UPlotChartProps {
  data: uPlot.AlignedData;
  options: uPlot.Options;
}

export function UPlotChart({ data, options }: UPlotChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const uplotRef = useRef<uPlot | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!chartRef.current) return;
    
    // Destroy existing instance
    if (uplotRef.current) {
      uplotRef.current.destroy();
    }
    
    // The width/height in options must be replaced by actual container dimensions if not provided
    const width = chartRef.current.clientWidth;
    const height = chartRef.current.clientHeight;
    
    const finalOptions = {
      ...options,
      width: options.width || width,
      height: options.height || height,
    };
    
    uplotRef.current = new uPlot(finalOptions, data, chartRef.current);
    
    return () => {
      if (uplotRef.current) {
        uplotRef.current.destroy();
        uplotRef.current = null;
      }
    };
  }, [options, theme]); // Re-init on theme change to apply new CSS variables

  useEffect(() => {
    if (uplotRef.current) {
      uplotRef.current.setData(data);
    }
  }, [data]);

  useEffect(() => {
    const handleResize = () => {
      if (uplotRef.current && chartRef.current) {
        uplotRef.current.setSize({
          width: chartRef.current.clientWidth,
          height: chartRef.current.clientHeight
        });
      }
    };
    
    const resizeObserver = new ResizeObserver(handleResize);
    if (chartRef.current) {
      resizeObserver.observe(chartRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return <div ref={chartRef} className="w-full h-full min-h-[50px] relative" />;
}
