"use client";
import React, { useRef } from "react";

export function ClickSpark({
  children,
  sparkColor = "#E8A857",
  sparkCount = 10,
  className = "",
}: {
  children: React.ReactNode;
  sparkColor?: string;
  sparkCount?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const triggerSpark = (e: React.MouseEvent<HTMLDivElement>) => {
    const root = containerRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (let i = 0; i < sparkCount; i++) {
      const dot = document.createElement("span");
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.4;
      const dist = 26 + Math.random() * 28;
      dot.style.position = "absolute";
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.width = "6px";
      dot.style.height = "2px";
      dot.style.borderRadius = "999px";
      dot.style.background = sparkColor;
      dot.style.pointerEvents = "none";
      dot.style.zIndex = "50";
      dot.style.transform = `translate(-50%, -50%) rotate(${angle}rad)`;
      root.appendChild(dot);
      dot.animate(
        [
          { transform: `translate(-50%, -50%) rotate(${angle}rad) translateX(0px) scale(1)`, opacity: 1 },
          { transform: `translate(-50%, -50%) rotate(${angle}rad) translateX(${dist}px) scale(0.2)`, opacity: 0 },
        ],
        { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      ).onfinish = () => dot.remove();
    }
  };

  return (
    <div ref={containerRef} onClick={triggerSpark} className={`relative inline-block overflow-visible ${className}`}>
      {children}
    </div>
  );
}
