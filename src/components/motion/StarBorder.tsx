"use client";
import React from "react";

export function StarBorder({
  children,
  className = "",
  innerClassName = "",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-[1px] ${className}`}>
      <div
        className="animate-star-spin pointer-events-none absolute -inset-[100%] opacity-75"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0%, transparent 65%, rgba(232,168,87,0.95) 82%, rgba(255,92,57,0.85) 90%, transparent 100%)",
        }}
      />
      <div className={`relative h-full w-full rounded-[15px] bg-surface ${innerClassName}`}>{children}</div>
    </div>
  );
}
