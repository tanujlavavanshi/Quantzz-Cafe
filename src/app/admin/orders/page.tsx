"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Flame, RotateCcw, Zap } from "lucide-react";
import type { OrderStatus } from "@/lib/types";
import { elapsedMinutes, formatCurrency } from "@/lib/utils";
import { SPRINGS } from "@/lib/springs";
import { useQuantzz } from "@/store/useQuantzzStore";

const LANES: { id: OrderStatus; title: string; accent: string; next?: OrderStatus; nextLabel?: string }[] = [
  { id: "new", title: "New Tickets", accent: "border-ember/40 text-ember", next: "brewing", nextLabel: "Start Brewing" },
  { id: "brewing", title: "Brewing / Kitchen", accent: "border-amber/40 text-amber", next: "ready", nextLabel: "Mark Ready" },
  { id: "ready", title: "Ready for Pickup", accent: "border-matcha/40 text-matcha", next: "completed", nextLabel: "Complete" },
  { id: "completed", title: "Completed", accent: "border-white/15 text-muted" },
];

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, toggleOrderRush } = useQuantzz();
  const [, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-amber">Barista & Kitchen Display System</div>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight flex items-center gap-2">
            <Flame className="h-7 w-7 text-ember" /> Live Order Queue
          </h1>
          <p className="text-xs text-muted mt-1">
            Advancing a ticket here immediately updates the customer&apos;s live order tracker on <span className="font-mono text-crema">/order</span>.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 items-start">
        {LANES.map((lane) => {
          const laneOrders = orders.filter((o) => o.status === lane.id);
          return (
            <div key={lane.id} className="rounded-2xl border border-white/[0.08] bg-surface/80 p-3.5 space-y-3 min-h-[340px]">
              <div className={`flex items-center justify-between border-b pb-2.5 ${lane.accent}`}>
                <span className="font-mono text-xs uppercase tracking-wider font-semibold">{lane.title}</span>
                <span className="rounded-md bg-white/[0.08] px-2 py-0.5 font-mono text-xs text-crema">{laneOrders.length}</span>
              </div>

              {laneOrders.length === 0 ? (
                <div className="py-12 text-center font-mono text-xs text-muted/60">No tickets</div>
              ) : (
                laneOrders.map((ord) => {
                  const mins = elapsedMinutes(ord.createdAt);
                  const urgent = ord.status !== "completed" && (mins >= 10 || ord.rush);
                  return (
                    <motion.div
                      layout
                      key={ord.id}
                      transition={SPRINGS.bouncy}
                      className={`rounded-xl border p-3.5 space-y-3 ${
                        ord.rush
                          ? "border-ember/60 bg-ember/[0.09]"
                          : urgent
                            ? "border-amber/40 bg-elevated"
                            : "border-white/[0.08] bg-elevated/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold text-amber">{ord.code}</span>
                            {ord.rush && (
                              <span className="rounded bg-ember px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-black">
                                RUSH
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-medium text-crema">{ord.customerName}</div>
                          <div className="font-mono text-[10px] uppercase text-muted">
                            {ord.mode} {ord.tableNumber ? `· ${ord.tableNumber}` : ""}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`inline-flex items-center gap-1 font-mono text-xs ${urgent ? "text-ember" : "text-muted"}`}>
                            <Clock className="h-3 w-3" /> {mins}m
                          </div>
                          <div className="font-mono text-xs text-crema/80 mt-0.5">{formatCurrency(ord.total)}</div>
                        </div>
                      </div>

                      <div className="space-y-1.5 border-y border-white/[0.06] py-2.5">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="text-xs">
                            <div className="font-medium text-crema">
                              <span className="font-mono text-amber mr-1">{it.quantity}×</span>
                              {it.name}
                            </div>
                            <div className="pl-5 text-[10px] text-muted">{it.summary}</div>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        {ord.status !== "completed" && (
                          <button
                            type="button"
                            onClick={() => toggleOrderRush(ord.id)}
                            title="Toggle Rush"
                            className={`cursor-pointer rounded-lg border p-1.5 transition-colors ${
                              ord.rush ? "border-ember bg-ember/20 text-ember" : "border-white/10 text-muted hover:text-ember"
                            }`}
                          >
                            <Zap className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {lane.next ? (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, lane.next!)}
                            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber py-1.5 text-xs font-semibold text-black hover:bg-[#f2b86d]"
                          >
                            {lane.nextLabel} <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, "ready")}
                            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 py-1.5 text-xs text-muted hover:text-crema"
                          >
                            <RotateCcw className="h-3 w-3" /> Reopen
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
