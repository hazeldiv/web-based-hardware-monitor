"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Tooltip({ children, content }: { children: React.ReactNode, content: React.ReactNode }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="relative flex items-center justify-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 px-2 py-1 text-xs text-bg-primary bg-text-primary rounded shadow-lg whitespace-nowrap z-50 pointer-events-none font-sans"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
