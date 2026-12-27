"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { SPRINGS } from "@/lib/springs";

export interface BounceCardItem {
  title: string;
  subtitle: string;
  price: string;
  image: string;
  tag: string;
}

export function BounceCards({ items, onSelect }: { items: BounceCardItem[]; onSelect?: (i: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const baseAngles = [-9, -3, 3, 9];

  return (
    <div className="relative flex h-[340px] w-full items-center justify-center py-6">
      {items.slice(0, 4).map((item, i) => {
        const isHovered = hovered === i;
        const offsetFromHovered = hovered === null ? 0 : i - hovered;
        const xSpread =
          hovered === null
            ? (i - 1.5) * 110
            : (i - 1.5) * 110 + (offsetFromHovered === 0 ? 0 : offsetFromHovered > 0 ? 58 : -58);
        const rotate = isHovered ? 0 : baseAngles[i] ?? 0;
        const y = isHovered ? -22 : Math.abs(i - 1.5) * 12;

        return (
          <motion.button
            key={item.title}
            type="button"
            onClick={() => onSelect?.(i)}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            animate={{ x: xSpread, y, rotate, scale: isHovered ? 1.07 : 1, zIndex: isHovered ? 30 : 10 + i }}
            transition={SPRINGS.bouncy}
            className="absolute h-[265px] w-[200px] sm:w-[225px] cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-elevated text-left shadow-2xl"
          >
            <img src={item.image} alt={item.title} className="h-full w-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
            <span className="absolute left-3 top-3 rounded-full border border-amber/40 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber backdrop-blur-md">
              {item.tag}
            </span>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <div className="font-mono text-xs text-amber">{item.price}</div>
              <div className="font-display text-base font-semibold leading-tight text-crema">{item.title}</div>
              <div className="mt-1 line-clamp-1 text-xs text-muted">{item.subtitle}</div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
