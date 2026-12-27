"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function AdminInventoryPage() {
  const { inventory, adjustInventory } = useQuantzz();

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-amber">Roastery & Bar Stock</div>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Inventory Manager</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {inventory.map((item) => {
          const pct = Math.round((item.current / item.capacity) * 100);
          const low = item.current <= item.reorderAt;
          return (
            <div key={item.id} className={`rounded-2xl border p-5 space-y-3 ${low ? "border-ember/40 bg-ember/[0.06]" : "border-white/[0.08] bg-surface"}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{item.category}</span>
                  <h2 className="font-display text-lg font-semibold text-crema">{item.name}</h2>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${low ? "border-ember/40 bg-ember/15 text-ember" : "border-matcha/35 bg-matcha/10 text-matcha"}`}>
                  {low ? "REORDER SOON" : "OK"}
                </span>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between font-mono text-xs">
                  <span className="text-crema">{item.current}{item.unit} / {item.capacity}{item.unit}</span>
                  <span className="text-muted">{pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${low ? "bg-ember" : "bg-amber"}`} style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => adjustInventory(item.id, -1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-elevated px-2.5 py-1 font-mono text-xs text-muted hover:text-crema"
                >
                  <Minus className="h-3 w-3" /> 1
                </button>
                <button
                  type="button"
                  onClick={() => adjustInventory(item.id, 5)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber/35 bg-amber/15 px-3 py-1 font-mono text-xs text-amber hover:bg-amber hover:text-black"
                >
                  <Plus className="h-3 w-3" /> Restock +5
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
