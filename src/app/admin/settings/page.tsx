"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { ElasticSlider } from "@/components/motion";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function AdminSettingsPage() {
  const { settings, updateSettings, resetDemoData } = useQuantzz();

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-amber">Store Controls</div>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Cafe Settings</h1>
        <p className="text-xs text-muted mt-1">Changes sync live to the header status badge and announcement bar on the storefront.</p>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-surface p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-lg font-semibold">Master Store Status</div>
            <div className="text-xs text-muted">Flip to pause online ordering in real time.</div>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ isOpen: !settings.isOpen })}
            className={`cursor-pointer rounded-xl border px-5 py-2.5 font-mono text-xs font-bold uppercase transition-colors ${
              settings.isOpen ? "border-matcha bg-matcha/20 text-matcha" : "border-ember bg-ember/20 text-ember"
            }`}
          >
            {settings.isOpen ? "OPEN FOR ORDERS" : "CLOSED / PAUSED"}
          </button>
        </div>

        <ElasticSlider
          label="Live Estimated Prep Wait Time"
          value={settings.waitMinutes}
          min={3}
          max={45}
          step={1}
          unit=" min"
          onChange={(v) => updateSettings({ waitMinutes: v })}
        />

        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-muted">Announcement Banner</label>
          <input
            value={settings.announcement}
            onChange={(e) => updateSettings({ announcement: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-crema focus:border-amber focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs uppercase text-muted">Weekday Hours</label>
            <input
              value={settings.hoursWeekday}
              onChange={(e) => updateSettings({ hoursWeekday: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 font-mono text-sm text-crema focus:border-amber focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs uppercase text-muted">Weekend Hours</label>
            <input
              value={settings.hoursWeekend}
              onChange={(e) => updateSettings({ hoursWeekend: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 font-mono text-sm text-crema focus:border-amber focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-muted">Guest Wi-Fi Name</label>
          <input
            value={settings.wifiName}
            onChange={(e) => updateSettings({ wifiName: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 font-mono text-sm text-crema focus:border-amber focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-ember/30 bg-ember/[0.06] p-6 flex items-center justify-between gap-4">
        <div>
          <div className="font-display text-base font-semibold text-crema">Reset Showcase Demo Data</div>
          <div className="text-xs text-muted">Restore default menu, orders, inventory, reservations & stamps.</div>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ember/40 bg-ember/20 px-4 py-2 font-mono text-xs font-semibold text-ember hover:bg-ember hover:text-black"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Data
        </button>
      </div>
    </div>
  );
}
