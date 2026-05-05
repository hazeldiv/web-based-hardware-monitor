"use client";

import { useEffect } from "react";
import { useTheme } from "./useTheme";

export function useKeyboardShortcuts(onToggleLock: () => void) {
  const { toggleTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case "t":
          toggleTheme();
          break;
        case "l":
          onToggleLock();
          break;
        case "r":
          if (confirm("Reset layout to default?")) {
            localStorage.removeItem("dashboard_layouts");
            window.location.reload();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleTheme, onToggleLock]);
}
