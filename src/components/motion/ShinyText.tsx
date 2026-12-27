"use client";
import React from "react";

export function ShinyText({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`animate-shiny bg-gradient-to-r from-[#9a948a] via-[#fff5de] to-[#9a948a] bg-clip-text text-transparent ${className}`}
    >
      {children}
    </span>
  );
}
