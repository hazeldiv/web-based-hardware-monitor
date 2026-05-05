"use client";

import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tooltip } from "@/components/ui/Tooltip";
import { Lock, Unlock } from "lucide-react";

export function Toolbar({ isLocked, onToggleLock }: { isLocked: boolean; onToggleLock: () => void }) {
  return (
    <header className="flex flex-col xs:flex-row items-center justify-between px-4 sm:px-6 py-3 border-b border-border-default bg-bg-secondary select-none gap-y-2 xs:gap-y-0">
      <div className="flex items-center space-x-4">
        <h1 className="text-lg sm:text-xl font-sans font-bold text-text-primary tracking-tight">Hardware Monitor</h1>
      </div>
      <div className="flex items-center space-x-4 sm:space-x-6">
        <Tooltip content={isLocked ? "Unlock Layout" : "Lock Layout"}>
          <button 
            onClick={onToggleLock}
            className="text-text-muted hover:text-text-primary transition-colors focus:outline-none"
            aria-label="Toggle Layout Lock"
          >
            {isLocked ? <Lock size={18} /> : <Unlock size={18} />}
          </button>
        </Tooltip>
        
        <Tooltip content="System Status: Connected">
          <div className="flex items-center space-x-2">
            <span className="hidden xs:inline text-sm text-text-secondary font-medium">Live</span>
            <StatusDot status="ok" />
          </div>
        </Tooltip>
        
        <div className="w-px h-6 bg-border-default"></div>
        <ThemeToggle />
      </div>
    </header>
  );
}
