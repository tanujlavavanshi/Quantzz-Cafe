"use client";
import React from "react";
import { motion } from "framer-motion";
import { SPRINGS } from "@/lib/springs";

export function GooeyNav({
  items,
  activeId,
  onChange,
  className = "",
}: {
  items: { id: string; label: string }[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={`inline-flex flex-wrap items-center gap-1 rounded-2xl border border-white/[0.08] bg-surface p-1.5 ${className}`}>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`relative cursor-pointer rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              active ? "text-black" : "text-muted hover:text-crema"
            }`}
          >
            {active && (
              <motion.span
                layoutId="quantzz-gooey-pill"
                transition={SPRINGS.bouncy}
                className="absolute inset-0 rounded-xl bg-amber shadow-[0_0_24px_rgba(232,168,87,0.35)]"
              />
            )}
            <span className="relative z-10 whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
