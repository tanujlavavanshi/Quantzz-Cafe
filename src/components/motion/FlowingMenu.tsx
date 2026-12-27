"use client";
import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SPRINGS } from "@/lib/springs";

export interface FlowingMenuItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  count: string;
  image: string;
}

export function FlowingMenu({ items }: { items: FlowingMenuItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
      {items.map((item) => {
        const isOpen = active === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            onMouseEnter={() => setActive(item.id)}
            onMouseLeave={() => setActive(null)}
            className="group relative flex items-center justify-between overflow-hidden px-4 py-6 sm:px-8 sm:py-8 transition-colors"
          >
            <motion.div
              initial={false}
              animate={{ opacity: isOpen ? 1 : 0, scaleY: isOpen ? 1 : 0.2 }}
              transition={SPRINGS.velvet}
              className="pointer-events-none absolute inset-0 origin-center bg-gradient-to-r from-amber/12 via-elevated/95 to-ember/10"
            />
            <div className="relative z-10 flex items-center gap-5 sm:gap-8">
              <motion.img
                src={item.image}
                alt={item.title}
                animate={{ opacity: isOpen ? 1 : 0.35, scale: isOpen ? 1.08 : 0.9, rotate: isOpen ? -3 : 0 }}
                transition={SPRINGS.bouncy}
                className="hidden sm:block h-16 w-24 rounded-xl object-cover border border-white/10"
              />
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-crema group-hover:text-amber transition-colors">
                    {item.title}
                  </h3>
                  <span className="font-mono text-xs text-muted">{item.count}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{item.subtitle}</p>
              </div>
            </div>
            <motion.div
              animate={{ x: isOpen ? 4 : 0, y: isOpen ? -4 : 0, scale: isOpen ? 1.15 : 1 }}
              transition={SPRINGS.bouncy}
              className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-crema group-hover:border-amber group-hover:text-amber"
            >
              <ArrowUpRight className="h-5 w-5" />
            </motion.div>
          </Link>
        );
      })}
    </div>
  );
}
