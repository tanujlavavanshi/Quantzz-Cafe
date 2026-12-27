"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Minus, Plus, Sparkles, X } from "lucide-react";
import type { CartModifierSelection, MenuItem } from "@/lib/types";
import { computeModifierDelta, formatCurrency } from "@/lib/utils";
import { SPRINGS } from "@/lib/springs";
import { ClickSpark, ElasticSlider } from "@/components/motion";
import { useQuantzz } from "@/store/useQuantzzStore";

const SIZES: ("Regular" | "Medium" | "Large")[] = ["Regular", "Medium", "Large"];
const MILKS: ("Toned Milk" | "Full Cream" | "Oat" | "Almond" | "Soy")[] = ["Toned Milk", "Full Cream", "Oat", "Almond", "Soy"];
const SHOTS: ("Standard" | "Extra Strong" | "Double Shot" | "Decaf")[] = ["Standard", "Extra Strong", "Double Shot", "Decaf"];
const SYRUPS = ["Jaggery / Gur", "Kesar Saffron", "Roasted Pistachio", "Rose Cardamom", "Malai Cold Foam"];
const ICE_LEVELS: ("Hot" | "Regular Ice" | "Less Ice" | "No Ice")[] = ["Hot", "Regular Ice", "Less Ice", "No Ice"];
const GRINDS: NonNullable<CartModifierSelection["grind"]>[] = ["Whole Bean", "South Indian Filter", "Espresso", "Pour-Over", "French Press"];

export function ItemCustomizerModal({
  item,
  onClose,
}: {
  item: MenuItem | null;
  onClose: () => void;
}) {
  const { addToCart, menu } = useQuantzz();
  const [qty, setQty] = useState(1);
  const [mod, setMod] = useState<CartModifierSelection>({
    size: "Medium",
    milk: "Full Cream",
    shots: "Standard",
    syrups: [],
    sweetness: 75,
    ice: "Hot",
    grind: "Whole Bean",
    subscribe: "one-time",
    notes: "",
  });

  useEffect(() => {
    if (item) {
      setQty(1);
      setMod({
        size: item.isBean ? undefined : item.customizable ? "Regular" : undefined,
        milk: item.isBean ? undefined : item.customizable ? "Toned Milk" : undefined,
        shots: item.isBean ? undefined : item.customizable ? "Standard" : undefined,
        syrups: [],
        sweetness: item.isBean ? undefined : 75,
        ice: item.isBean ? undefined : item.telemetry?.toLowerCase().includes("cold") || item.telemetry?.toLowerCase().includes("iced") ? "Regular Ice" : "Hot",
        grind: item.isBean ? "Whole Bean" : undefined,
        subscribe: item.isBean ? "one-time" : undefined,
        notes: "",
      });
    }
  }, [item]);

  if (!item) return null;

  const toggleSyrup = (s: string) => {
    setMod((prev) => {
      const list = prev.syrups || [];
      return { ...prev, syrups: list.includes(s) ? list.filter((x) => x !== s) : [...list, s] };
    });
  };

  const baseUnit = item.price + computeModifierDelta(mod);
  const finalUnit = mod.subscribe && mod.subscribe !== "one-time" ? baseUnit * 0.85 : baseUnit;
  const pairings = (item.pairWithIds || [])
    .map((id) => menu.find((m) => m.id === id))
    .filter(Boolean) as MenuItem[];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={SPRINGS.velvet}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/12 bg-surface shadow-2xl"
        >
          <div className="relative h-48 shrink-0 overflow-hidden">
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-black/40 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 cursor-pointer rounded-full border border-white/20 bg-black/60 p-2 text-crema backdrop-blur-md hover:border-amber"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="absolute bottom-4 left-5 right-5">
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {item.tags.map((t) => (
                  <span key={t} className="rounded-full border border-amber/30 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-amber backdrop-blur-md">
                    {t}
                  </span>
                ))}
              </div>
              <h2 className="font-display text-2xl font-bold text-crema">{item.name}</h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <p className="text-sm text-muted leading-relaxed">{item.description}</p>

            {(item.telemetry || item.tastingNotes) && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.06] bg-black/30 p-3 font-mono text-xs">
                {item.telemetry && <span className="text-amber">{item.telemetry}</span>}
                {item.tastingNotes?.map((n) => (
                  <span key={n} className="rounded-md bg-white/[0.06] px-2 py-0.5 text-crema/80">
                    {n}
                  </span>
                ))}
              </div>
            )}

            {item.isBean && (
              <>
                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Grind Size</div>
                  <div className="flex flex-wrap gap-2">
                    {GRINDS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setMod((p) => ({ ...p, grind: g }))}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          mod.grind === g ? "border-amber bg-amber/20 text-amber" : "border-white/10 bg-elevated text-muted hover:text-crema"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Purchase Frequency</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(["one-time", "weekly", "biweekly", "monthly"] as const).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setMod((p) => ({ ...p, subscribe: sub }))}
                        className={`cursor-pointer rounded-xl border px-3 py-2 text-xs capitalize transition-colors ${
                          mod.subscribe === sub ? "border-matcha bg-matcha/15 text-matcha" : "border-white/10 bg-elevated text-muted"
                        }`}
                      >
                        {sub === "one-time" ? "One-time" : `${sub} (-15%)`}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {!item.isBean && item.customizable && (
              <>
                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Size</div>
                  <div className="grid grid-cols-3 gap-2">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setMod((p) => ({ ...p, size: s }))}
                        className={`cursor-pointer rounded-xl border py-2 text-xs font-mono transition-colors ${
                          mod.size === s ? "border-amber bg-amber/20 text-amber" : "border-white/10 bg-elevated text-muted"
                        }`}
                      >
                        {s} {s === "Medium" ? "+₹40" : s === "Large" ? "+₹70" : ""}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Milk Choice</div>
                  <div className="flex flex-wrap gap-2">
                    {MILKS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMod((p) => ({ ...p, milk: m }))}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          mod.milk === m ? "border-amber bg-amber/20 text-amber" : "border-white/10 bg-elevated text-muted"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Espresso Shots</div>
                  <div className="flex flex-wrap gap-2">
                    {SHOTS.map((sh) => (
                      <button
                        key={sh}
                        type="button"
                        onClick={() => setMod((p) => ({ ...p, shots: sh }))}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          mod.shots === sh ? "border-amber bg-amber/20 text-amber" : "border-white/10 bg-elevated text-muted"
                        }`}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                </div>

                <ElasticSlider
                  label="Sugar / Gur Level"
                  value={mod.sweetness ?? 75}
                  min={0}
                  max={100}
                  step={25}
                  unit="%"
                  onChange={(v) => setMod((p) => ({ ...p, sweetness: v }))}
                />

                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Temperature / Ice</div>
                  <div className="flex flex-wrap gap-2">
                    {ICE_LEVELS.map((ice) => (
                      <button
                        key={ice}
                        type="button"
                        onClick={() => setMod((p) => ({ ...p, ice }))}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          mod.ice === ice ? "border-amber bg-amber/20 text-amber" : "border-white/10 bg-elevated text-muted"
                        }`}
                      >
                        {ice}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted">Indian Syrups & Cold Foam</div>
                  <div className="flex flex-wrap gap-2">
                    {SYRUPS.map((sy) => {
                      const active = mod.syrups?.includes(sy);
                      return (
                        <button
                          key={sy}
                          type="button"
                          onClick={() => toggleSyrup(sy)}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            active ? "border-ember bg-ember/20 text-crema" : "border-white/10 bg-elevated text-muted"
                          }`}
                        >
                          {sy}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-wider text-muted">Barista Note</label>
              <input
                type="text"
                placeholder="Jain prep, extra hot, less sugar, no chicory..."
                value={mod.notes || ""}
                onChange={(e) => setMod((p) => ({ ...p, notes: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-crema placeholder:text-muted/60 focus:border-amber focus:outline-none"
              />
            </div>

            {pairings.length > 0 && (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs uppercase tracking-wider text-amber">
                  <Sparkles className="h-3.5 w-3.5" /> Pairs Well With
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {pairings.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addToCart(p)}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.08] bg-elevated/60 p-2 text-left hover:border-amber/40 transition-colors"
                    >
                      <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-medium text-crema">{p.name}</div>
                        <div className="font-mono text-[11px] text-amber">+{formatCurrency(p.price)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 border-t border-white/[0.08] bg-canvas/90 p-4 sm:p-5">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surface px-2 py-1.5">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="cursor-pointer p-1 text-muted hover:text-crema">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center font-mono text-sm tabular-nums">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} className="cursor-pointer p-1 text-muted hover:text-crema">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <ClickSpark className="flex-1">
              <button
                type="button"
                disabled={item.soldOut}
                onClick={() => {
                  addToCart(item, mod, qty);
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber py-3 text-sm font-semibold text-black hover:bg-[#f2b86d] disabled:opacity-40 transition-colors"
              >
                <Flame className="h-4 w-4" />
                {item.soldOut ? "Sold Out" : `Add to Bag · ${formatCurrency(finalUnit * qty)}`}
              </button>
            </ClickSpark>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
