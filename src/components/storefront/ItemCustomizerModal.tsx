"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
  const [mounted, setMounted] = useState(false);
  const [qty, setQty] = useState(1);
  const [mod, setMod] = useState<CartModifierSelection>({
    size: "Regular",
    milk: "Toned Milk",
    shots: "Standard",
    syrups: [],
    sweetness: 75,
    ice: "Hot",
    grind: "Whole Bean",
    subscribe: "one-time",
    notes: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!item) return;
    setQty(1);
    setMod({
      size: item.isBean ? undefined : item.customizable ? "Regular" : undefined,
      milk: item.isBean ? undefined : item.customizable ? "Toned Milk" : undefined,
      shots: item.isBean ? undefined : item.customizable ? "Standard" : undefined,
      syrups: [],
      sweetness: item.isBean ? undefined : 75,
      ice: item.isBean
        ? undefined
        : item.telemetry?.toLowerCase().includes("cold") || item.telemetry?.toLowerCase().includes("iced")
          ? "Regular Ice"
          : "Hot",
      grind: item.isBean ? "Whole Bean" : undefined,
      subscribe: item.isBean ? "one-time" : undefined,
      notes: "",
    });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  if (!mounted) return null;

  const toggleSyrup = (s: string) => {
    setMod((prev) => {
      const list = prev.syrups || [];
      return { ...prev, syrups: list.includes(s) ? list.filter((x) => x !== s) : [...list, s] };
    });
  };

  const baseUnit = item ? item.price + computeModifierDelta(mod) : 0;
  const finalUnit = mod.subscribe && mod.subscribe !== "one-time" ? baseUnit * 0.85 : baseUnit;
  const pairings = item
    ? ((item.pairWithIds || []).map((id) => menu.find((m) => m.id === id)).filter(Boolean) as MenuItem[])
    : [];

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          key="customizer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-[#030512]/80 p-0 sm:p-4 backdrop-blur-sm"
        >
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={SPRINGS.snappy}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#f5d08a]/25 bg-[#0a1029] text-[#f8f7ff] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Header Photo */}
            <div className="relative h-48 sm:h-52 shrink-0 overflow-hidden">
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a1029] via-[#0a1029]/45 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-4 top-4 cursor-pointer rounded-full border border-white/25 bg-[#050816]/80 p-2 text-white hover:border-[#f5d08a] hover:text-[#f5d08a] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5">
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded border bg-[#050816]/85 ${
                      item.isVeg ? "border-emerald-400" : "border-rose-400"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${item.isVeg ? "bg-emerald-400" : "bg-rose-400"}`} />
                  </span>
                  {item.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#f5d08a]/35 bg-[#050816]/80 px-2.5 py-0.5 text-[10px] font-medium text-[#f5d08a]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex items-end justify-between gap-3">
                  <h2 className="font-display text-3xl text-white leading-none">{item.name}</h2>
                  <span className="font-mono text-lg font-bold text-[#f5d08a] tabular-nums shrink-0">
                    {formatCurrency(item.price)}
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              <p className="text-sm text-indigo-100/80 leading-relaxed">{item.description}</p>

              {/* Specs Grid */}
              {(item.telemetry || item.calories || item.caffeineMg !== undefined || item.origin) && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {item.telemetry && (
                    <div className="col-span-2 rounded-xl border border-indigo-200/15 bg-[#050816]/70 px-3 py-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-200/60">Brew Spec</div>
                      <div className="mt-0.5 text-xs font-semibold text-[#f5d08a]">{item.telemetry}</div>
                    </div>
                  )}
                  {typeof item.calories === "number" && (
                    <div className="rounded-xl border border-indigo-200/15 bg-[#050816]/70 px-3 py-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-200/60">Calories</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-white">{item.calories} kcal</div>
                    </div>
                  )}
                  {typeof item.caffeineMg === "number" && (
                    <div className="rounded-xl border border-indigo-200/15 bg-[#050816]/70 px-3 py-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-200/60">Caffeine</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-sky-300">{item.caffeineMg} mg</div>
                    </div>
                  )}
                  {item.origin && (
                    <div className="rounded-xl border border-indigo-200/15 bg-[#050816]/70 px-3 py-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-200/60">Origin</div>
                      <div className="mt-0.5 text-xs font-semibold text-white">{item.origin}</div>
                    </div>
                  )}
                  {item.process && (
                    <div className="rounded-xl border border-indigo-200/15 bg-[#050816]/70 px-3 py-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-200/60">Process</div>
                      <div className="mt-0.5 text-xs font-semibold text-white">{item.process}</div>
                    </div>
                  )}
                  {item.altitude && (
                    <div className="rounded-xl border border-indigo-200/15 bg-[#050816]/70 px-3 py-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-200/60">Altitude</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-white">{item.altitude}</div>
                    </div>
                  )}
                </div>
              )}

              {item.tastingNotes && item.tastingNotes.length > 0 && (
                <div>
                  <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-indigo-200/65">
                    Tasting Notes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tastingNotes.map((n) => (
                      <span
                        key={n}
                        className="rounded-full border border-violet-300/25 bg-violet-500/15 px-3 py-1 text-xs text-violet-100"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {item.isBean && (
                <>
                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">Grind Size</div>
                    <div className="flex flex-wrap gap-2">
                      {GRINDS.map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setMod((p) => ({ ...p, grind: g }))}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            mod.grind === g
                              ? "border-[#f5d08a] bg-[#f5d08a]/20 text-[#f5d08a] font-semibold"
                              : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75 hover:text-white"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">
                      Purchase Frequency
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(["one-time", "weekly", "biweekly", "monthly"] as const).map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setMod((p) => ({ ...p, subscribe: sub }))}
                          className={`cursor-pointer rounded-xl border px-3 py-2 text-xs capitalize transition-colors ${
                            mod.subscribe === sub
                              ? "border-emerald-400 bg-emerald-400/15 text-emerald-300 font-semibold"
                              : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75"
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
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">Cup Size</div>
                    <div className="grid grid-cols-3 gap-2">
                      {SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setMod((p) => ({ ...p, size: s }))}
                          className={`cursor-pointer rounded-xl border py-2.5 text-xs font-medium transition-colors ${
                            mod.size === s
                              ? "border-[#f5d08a] bg-[#f5d08a]/20 text-[#f5d08a]"
                              : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75"
                          }`}
                        >
                          {s} {s === "Medium" ? "+₹40" : s === "Large" ? "+₹70" : ""}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">Milk Choice</div>
                    <div className="flex flex-wrap gap-2">
                      {MILKS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMod((p) => ({ ...p, milk: m }))}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            mod.milk === m
                              ? "border-[#f5d08a] bg-[#f5d08a]/20 text-[#f5d08a] font-semibold"
                              : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">Strength / Shots</div>
                    <div className="flex flex-wrap gap-2">
                      {SHOTS.map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => setMod((p) => ({ ...p, shots: sh }))}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            mod.shots === sh
                              ? "border-[#f5d08a] bg-[#f5d08a]/20 text-[#f5d08a] font-semibold"
                              : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75"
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
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">
                      Temperature / Ice
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ICE_LEVELS.map((ice) => (
                        <button
                          key={ice}
                          type="button"
                          onClick={() => setMod((p) => ({ ...p, ice }))}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            mod.ice === ice
                              ? "border-[#f5d08a] bg-[#f5d08a]/20 text-[#f5d08a] font-semibold"
                              : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75"
                          }`}
                        >
                          {ice}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-indigo-200/70">
                      Indian Syrups &amp; Cold Foam
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {SYRUPS.map((sy) => {
                        const active = mod.syrups?.includes(sy);
                        return (
                          <button
                            key={sy}
                            type="button"
                            onClick={() => toggleSyrup(sy)}
                            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                              active
                                ? "border-sky-300 bg-sky-400/20 text-white font-semibold"
                                : "border-indigo-200/15 bg-[#050816]/60 text-indigo-100/75"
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
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-indigo-200/70">
                  Barista Note
                </label>
                <input
                  type="text"
                  placeholder="Jain prep, extra hot, less sugar, no chicory..."
                  value={mod.notes || ""}
                  onChange={(e) => setMod((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-[#f5d08a] focus:outline-none"
                />
              </div>

              {pairings.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#f5d08a]">
                    <Sparkles className="h-3.5 w-3.5" /> Pairs Well With
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {pairings.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => addToCart(p)}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-indigo-200/15 bg-[#050816]/60 p-2.5 text-left hover:border-[#f5d08a]/50 transition-colors"
                      >
                        <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-white">{p.name}</div>
                          <div className="font-mono text-[11px] text-[#f5d08a]">+{formatCurrency(p.price)}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTA */}
            <div className="flex items-center gap-3 border-t border-indigo-200/15 bg-[#06091e] p-4 sm:p-5">
              <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/20 bg-[#0d1433] px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="cursor-pointer p-1 text-indigo-200 hover:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-mono text-sm text-white tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="cursor-pointer p-1 text-indigo-200 hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <ClickSpark className="flex-1" sparkColor="#f5d08a">
                <button
                  type="button"
                  disabled={item.soldOut}
                  onClick={() => {
                    addToCart(item, mod, qty);
                    onClose();
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5d08a] via-[#d4a44d] to-[#c4b5fd] py-3 text-sm font-bold text-[#050816] hover:brightness-105 disabled:opacity-40 transition-all"
                >
                  <Flame className="h-4 w-4" />
                  {item.soldOut ? "Sold Out" : `Add to Bag · ${formatCurrency(finalUnit * qty)}`}
                </button>
              </ClickSpark>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}