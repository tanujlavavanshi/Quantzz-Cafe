"use client";
import React from "react";

export function Aurora({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <div className="animate-aurora-a absolute -left-24 -top-24 h-[460px] w-[520px] rounded-full bg-amber/18 blur-[120px]" />
      <div className="animate-aurora-b absolute -right-24 top-10 h-[420px] w-[460px] rounded-full bg-ember/14 blur-[130px]" />
      <div className="animate-aurora-a absolute bottom-[-160px] left-1/3 h-[380px] w-[480px] rounded-full bg-cobalt/10 blur-[140px]" />
    </div>
  );
}
