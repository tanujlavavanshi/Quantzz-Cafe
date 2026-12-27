"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function AdminMarketingPage() {
  const { promos, togglePromoActive, addPromo, catering, updateCateringStatus, events } = useQuantzz();
  const [code, setCode] = useState("");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("12");

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    addPromo({
      code: code.trim().toUpperCase(),
      type: "percent",
      value: Number(value) || 10,
      minOrder: Number(minOrder) || 0,
      active: true,
      description: `${value}% off orders over $${minOrder}`,
    });
    setCode("");
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-amber">Growth & Community</div>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Events, Catering & Promo Codes</h1>
      </div>

      {/* Promos */}
      <section className="rounded-2xl border border-white/[0.08] bg-surface p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold">Promo Codes</h2>
        <form onSubmit={handleAddPromo} className="grid gap-3 sm:grid-cols-4">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CODE (e.g. LATTE20)" className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm uppercase text-crema focus:border-amber focus:outline-none" />
          <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="% Off" className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-crema focus:border-amber focus:outline-none" />
          <input type="number" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="Min Order ($)" className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-crema focus:border-amber focus:outline-none" />
          <button type="submit" className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber py-2 text-sm font-semibold text-black">
            <Plus className="h-4 w-4" /> Create Promo
          </button>
        </form>
        <div className="grid gap-3 sm:grid-cols-3">
          {promos.map((p) => (
            <div key={p.code} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-elevated/70 p-4">
              <div>
                <div className="font-mono text-sm font-bold text-amber">{p.code}</div>
                <div className="text-xs text-muted">{p.description}</div>
              </div>
              <button
                type="button"
                onClick={() => togglePromoActive(p.code)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                  p.active ? "border-matcha/40 bg-matcha/15 text-matcha" : "border-white/15 bg-black/40 text-muted"
                }`}
              >
                {p.active ? "ACTIVE" : "OFF"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Catering Leads */}
      <section className="rounded-2xl border border-white/[0.08] bg-surface p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold">Catering Inquiries ({catering.length})</h2>
        <div className="space-y-3">
          {catering.map((lead) => (
            <div key={lead.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-elevated/70 p-4">
              <div>
                <div className="font-medium text-crema">{lead.company} · <span className="text-amber">{lead.packageName}</span></div>
                <div className="font-mono text-xs text-muted">{lead.contactName} ({lead.email}) · {lead.guests} guests · {lead.date}</div>
                {lead.notes && <div className="mt-1 text-xs text-crema/70">{lead.notes}</div>}
              </div>
              <div className="flex gap-1.5">
                {(["new", "reviewed", "booked"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateCateringStatus(lead.id, st)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[10px] uppercase ${
                      lead.status === st ? "border-matcha bg-matcha/15 text-matcha" : "border-white/10 text-muted"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Events Capacity */}
      <section className="rounded-2xl border border-white/[0.08] bg-surface p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold">Upcoming Events RSVP Fill</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {events.map((e) => (
            <div key={e.id} className="rounded-xl border border-white/[0.08] bg-elevated/70 p-4">
              <div className="text-sm font-semibold text-crema">{e.title}</div>
              <div className="font-mono text-xs text-muted mt-1">{e.dateLabel} · {e.timeLabel}</div>
              <div className="mt-3 font-mono text-xs text-amber">{e.seatsTaken} / {e.seatsTotal} seats booked</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
