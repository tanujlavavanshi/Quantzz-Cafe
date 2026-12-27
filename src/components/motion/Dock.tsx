"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { SPRINGS } from "@/lib/springs";

export interface DockItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

export function Dock({ items, className = "" }: { items: DockItem[]; className?: string }) {
  const pathname = usePathname();

  return (
    <motion.nav
      initial={{ y: 28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={SPRINGS.velvet}
      className={`fixed bottom-3.5 left-1/2 z-40 flex max-w-[96vw] -translate-x-1/2 items-center gap-0.5 sm:gap-1 rounded-full border border-[#c4b5fd]/25 bg-[#06091e]/88 px-1.5 sm:px-2 py-1.5 shadow-[0_20px_50px_rgba(3,5,18,0.85)] backdrop-blur-md ${className}`}
      aria-label="Quick navigation"
    >
      {items.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={true}
            className={`relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 sm:py-2 transition-colors active:scale-95 ${
              active ? "text-[#050816]" : "text-indigo-100/80 hover:text-[#f5d08a]"
            }`}
          >
            {active && (
              <motion.span
                layoutId="quantzz-active-dock-pill"
                transition={{ type: "spring", stiffness: 650, damping: 42, mass: 0.45 }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-[#f5d08a] via-[#c4b5fd] to-[#38bdf8] shadow-[0_4px_20px_rgba(124,58,237,0.45)]"
              />
            )}
            <motion.span
              whileTap={{ scale: 0.88 }}
              whileHover={{ y: -1 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="relative z-10 flex items-center justify-center"
            >
              {item.icon}
              {typeof item.badge === "number" && item.badge > 0 && (
                <motion.span
                  key={item.badge}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={SPRINGS.bouncy}
                  className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-400 px-1 text-[9px] font-bold text-[#050816] tabular-nums"
                >
                  {item.badge}
                </motion.span>
              )}
            </motion.span>
            <span className="relative z-10 text-[9px] sm:text-xs font-medium tracking-wide whitespace-nowrap">
              {item.label}
            </span>
          </Link>
        );
      })}
    </motion.nav>
  );
}