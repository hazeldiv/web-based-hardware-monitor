"use client";

import { forwardRef } from "react";
import { GripHorizontal } from "lucide-react";

interface PanelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  children: React.ReactNode;
}

export const PanelCard = forwardRef<HTMLDivElement, PanelCardProps>(
  ({ title, children, className = "", ...props }, ref) => {
    return (
      <div 
        ref={ref} 
        className={`flex flex-col h-full bg-bg-card rounded-lg border border-border-default hover:border-border-hover overflow-hidden transition-colors ${className}`}
        {...props}
      >
        <div className="flex items-center justify-between px-4 py-2 border-b border-border-default bg-bg-secondary select-none">
          <h3 className="font-sans font-semibold text-text-primary text-sm">{title}</h3>
          <div className="panel-drag-handle cursor-grab active:cursor-grabbing text-text-muted hover:text-text-primary transition-colors">
            <GripHorizontal size={16} />
          </div>
        </div>
        <div className="flex-1 p-4 overflow-hidden relative">
          {children}
        </div>
      </div>
    );
  }
);

PanelCard.displayName = "PanelCard";
