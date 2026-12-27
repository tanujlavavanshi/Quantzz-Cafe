"use client";
import React, { useEffect, useRef } from "react";

export function DotGrid({
  className = "",
  gap = 34,
  baseColor = "rgba(255,255,255,0.12)",
  activeColor = "#E8A857",
}: {
  className?: string;
  gap?: number;
  baseColor?: string;
  activeColor?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pointer = { x: -9999, y: -9999 };
    let raf = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const radius = 150;
      for (let x = gap / 2; x < canvas.width; x += gap) {
        for (let y = gap / 2; y < canvas.height; y += gap) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          let ox = x;
          let oy = y;
          let dotR = 1.25;
          let color = baseColor;
          if (dist < radius && dist > 0) {
            const t = 1 - dist / radius;
            const push = t * 10;
            ox += (dx / dist) * push;
            oy += (dy / dist) * push;
            dotR = 1.25 + t * 2.2;
            color = t > 0.25 ? activeColor : baseColor;
          }
          ctx.beginPath();
          ctx.arc(ox, oy, dotR, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [activeColor, baseColor, gap]);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
