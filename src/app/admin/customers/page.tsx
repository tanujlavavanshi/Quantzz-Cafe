"use client";

import React from "react";
import { Minus, Plus, Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function AdminCustomersPage() {
  const { customers, adjustCustomerStamps } = useQuantzz();

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-amber">Loyalty CRM</div>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Customers & Quantzz Stamps</h1>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/[0.08] font-mono text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Lifetime Spend</th>
              <th className="px-4 py-3 text-right">Stamps (0–10)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-crema">{c.name}</div>
                  <div className="font-mono text-[11px] text-muted">{c.email} · Last: {c.lastVisit}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 font-mono text-[10px] text-amber">
                    <Sparkles className="h-3 w-3" /> {c.tier}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{c.ordersCount}</td>
                <td className="px-4 py-3 font-mono text-xs text-matcha">{formatCurrency(c.lifetimeSpend)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-elevated px-2 py-1">
                    <button type="button" onClick={() => adjustCustomerStamps(c.id, -1)} className="cursor-pointer text-muted hover:text-crema">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs text-amber">{c.stamps}/10</span>
                    <button type="button" onClick={() => adjustCustomerStamps(c.id, 1)} className="cursor-pointer text-muted hover:text-crema">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
