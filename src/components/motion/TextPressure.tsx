"use client";
import React, { useEffect, useRef, useState } from "react";

export function TextPressure({
  text,
  className = "",
  minWeight = 300,
  maxWeight = 800,
}: {
  text: string;
  className?: string;
  minWeight?: number;
  maxWeight?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let raf = 0;
    const pointer = { x: -9999, y: -9999 };
    const handleMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const handleLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseleave", handleLeave);

    const tick = () => {
      charsRef.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(pointer.x - cx, pointer.y - cy);
        const radius = 260;
        const t = Math.max(0, 1 - dist / radius);
        const weight = Math.round(minWeight + (maxWeight - minWeight) * t);
        const scaleY = 1 + t * 0.22;
        const translateY = -t * 10;
        el.style.fontWeight = String(weight);
        el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scaleY(${scaleY.toFixed(3)})`;
        el.style.color = t > 0.35 ? `rgb(${Math.round(244 - 12 * t)}, ${Math.round(239 - 71 * t)}, ${Math.round(230 - 143 * t)})` : "";
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, [maxWeight, minWeight]);

  return (
    <div ref={containerRef} className={`flex select-none items-baseline justify-center whitespace-nowrap ${className}`} aria-label={text}>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          ref={(el) => {
            charsRef.current[i] = el;
          }}
          className="inline-block origin-bottom transition-colors duration-150 will-change-transform"
          style={{ fontWeight: mounted ? 500 : 700 }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </div>
  );
}
