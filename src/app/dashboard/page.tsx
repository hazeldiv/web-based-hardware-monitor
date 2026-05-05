"use client";

import { useState } from "react";
import { Toolbar } from "@/components/layout/Toolbar";
import { DashboardGrid } from "@/components/layout/DashboardGrid";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

export default function DashboardPage() {
  const [isLocked, setIsLocked] = useState(false);

  useKeyboardShortcuts(() => setIsLocked(prev => !prev));

  return (
    <main className="flex-1 flex flex-col bg-bg-primary overflow-hidden h-screen">
      <Toolbar isLocked={isLocked} onToggleLock={() => setIsLocked(!isLocked)} />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 mx-auto max-w-[1920px]">
          <DashboardGrid isLocked={isLocked} />
        </div>
      </div>
    </main>
  );
}
