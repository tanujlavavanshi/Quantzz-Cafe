"use client";

import React from "react";
import { Users } from "lucide-react";
import type { CafeTable, ReservationStatus } from "@/lib/types";
import { useQuantzz } from "@/store/useQuantzzStore";

const TABLE_STATUSES: CafeTable["status"][] = ["available", "reserved", "seated", "cleaning"];
const RES_COLOR: Record<CafeTable["status"], string> = {
  available: "border-matcha/40 bg-matcha/10 text-matcha",
  reserved: "border-amber/40 bg-amber/12 text-amber",
  seated: "border-cobalt/40 bg-cobalt/15 text-cobalt",
  cleaning: "border-white/15 bg-elevated text-muted",
};

export default function AdminReservationsPage() {
  const { tables, reservations, setTableStatus, updateReservationStatus } = useQuantzz();

  const cycleTable = (t: CafeTable) => {
    const next = TABLE_STATUSES[(TABLE_STATUSES.indexOf(t.status) + 1) % TABLE_STATUSES.length];
    setTableStatus(t.id, next);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-amber">Floor Plan & Bookings</div>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Reservations Manager</h1>
        <p className="text-xs text-muted mt-1">Click any table tile to cycle its live status (Available → Reserved → Seated → Cleaning).</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {tables.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => cycleTable(t)}
            className={`cursor-pointer rounded-2xl border p-4 text-left transition-transform hover:scale-[1.02] ${RES_COLOR[t.status]}`}
          >
            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span>{t.label}</span>
              <span>{t.id}</span>
            </div>
            <div className="mt-1 text-[11px] opacity-80">{t.zone}</div>
            <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase">
              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {t.seats}</span>
              <span>{t.status}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/[0.08] font-mono text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Time & Party</th>
              <th className="px-4 py-3">Zone / Table</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {reservations.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-crema">{r.name} <span className="font-mono text-xs text-amber ml-1">{r.code}</span></div>
                  <div className="text-xs text-muted">{r.occasion}{r.notes ? ` · ${r.notes}` : ""}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  <div>{r.date} · {r.time}</div>
                  <div className="text-muted">{r.partySize} guests</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-crema/90">{r.zone} · {r.tableId}</td>
                <td className="px-4 py-3 font-mono text-[11px] uppercase text-matcha">{r.status}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    {(["confirmed", "seated", "completed", "no-show"] as ReservationStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateReservationStatus(r.id, st)}
                        className={`cursor-pointer rounded-lg border px-2 py-1 font-mono text-[10px] capitalize ${
                          r.status === st ? "border-amber bg-amber/20 text-amber" : "border-white/10 bg-elevated text-muted hover:text-crema"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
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
