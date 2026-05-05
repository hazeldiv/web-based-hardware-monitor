import uPlot from "uplot";

// Helper to get CSS variables reliably in the browser
function getVar(name: string) {
  if (typeof window === "undefined") return "#fff";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 
         getComputedStyle(document.body).getPropertyValue(name).trim();
}

export function getUPlotThemeConfig(): Partial<uPlot.Options> {
  const textPrimary = getVar("--color-text-primary");
  const textMuted = getVar("--color-text-muted");
  const borderDefault = getVar("--color-border-default");

  return {
    axes: [
      {
        stroke: textPrimary,
        font: "12px Inter, sans-serif",
        grid: { stroke: borderDefault, width: 1 },
        ticks: { stroke: borderDefault, width: 1 }
      },
      {
        stroke: textPrimary,
        font: "12px Inter, sans-serif",
        grid: { stroke: borderDefault, width: 1 },
        ticks: { stroke: borderDefault, width: 1 }
      }
    ]
  };
}

export function getStatusColors() {
  return {
    ok: getVar("--color-status-ok"),
    warn: getVar("--color-status-warn"),
    critical: getVar("--color-status-critical"),
    accent: getVar("--color-accent"),
  };
}
