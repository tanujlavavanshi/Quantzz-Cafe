"use client";
import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { SPRINGS } from "@/lib/springs";

export function ElasticSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 25,
  unit = "%",
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  label?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [stretch, setStretch] = useState(0);

  const updateFromClientX = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const rawPct = (clientX - rect.left) / rect.width;
    if (rawPct < 0) setStretch(Math.max(-14, rawPct * 24));
    else if (rawPct > 1) setStretch(Math.min(14, (rawPct - 1) * 24));
    else setStretch(0);

    const clamped = Math.max(0, Math.min(1, rawPct));
    const rawVal = min + clamped * (max - min);
    const snapped = Math.round(rawVal / step) * step;
    onChange(Math.max(min, Math.min(max, snapped)));
  };

  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="select-none">
      {label && (
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider text-muted">{label}</span>
          <span className="font-mono font-medium text-amber tabular-nums">
            {value}
            {unit}
          </span>
        </div>
      )}
      <motion.div
        ref={trackRef}
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => dragging && updateFromClientX(e.clientX)}
        onPointerUp={() => {
          setDragging(false);
          setStretch(0);
        }}
        animate={{ x: stretch, scaleY: dragging ? 1.25 : 1 }}
        transition={SPRINGS.bouncy}
        className="relative flex h-6 cursor-pointer items-center"
      >
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-amber/80 via-amber to-ember"
            animate={{ width: `${pct}%` }}
            transition={SPRINGS.snappy}
          />
        </div>
        <motion.div
          animate={{ left: `${pct}%`, scale: dragging ? 1.3 : 1 }}
          transition={SPRINGS.bouncy}
          className="absolute h-4 w-4 -translate-x-1/2 rounded-full border-2 border-canvas bg-crema shadow-lg"
        />
      </motion.div>
    </div>
  );
}
