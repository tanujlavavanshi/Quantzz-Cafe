"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { Plus, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { ClickSpark, GooeyNav, SplitText, SpotlightCard } from "@/components/motion";
import { ItemCustomizerModal } from "@/components/storefront/ItemCustomizerModal";
import { CATEGORY_META } from "@/data/seed";
import type { DietaryTag, MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

const DIETARY_FILTERS: DietaryTag[] = ["Pure Veg", "Jain", "Eggless", "Vegan", "Gluten-Free", "Bestseller", "Signature"];

export default function MenuPage() {
  const { menu, addToCart } = useQuantzz();
  const [activeCat, setActiveCat] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietaryTag | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return menu.filter((item) => {
      if (activeCat !== "all" && item.category !== activeCat) return false;
      if (diet && !item.tags.includes(diet)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.tastingNotes?.some((n) => n.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [activeCat, diet, menu, query]);

  useEffect(() => {
    if (!gridRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animate(gridRef.current.querySelectorAll(".menu-card"), {
      opacity: [0, 1],
      translateY: [18, 0],
      scale: [0.97, 1],
      duration: 460,
      ease: "outExpo",
      delay: stagger(35),
    });
  }, [activeCat, diet]);

  const catTabs = [{ id: "all", label: "All" }, ...CATEGORY_META.map((c) => ({ id: c.id, label: c.short }))];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-amber">Pure Veg · Jain Friendly · Fresh Daily</div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight">
            <SplitText text="Quantzz India Menu." />
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Tap <strong className="text-crema">Quick Add</strong> for instant ordering or <strong className="text-crema">Customize</strong> for milk, jaggery/sugar, strength & Jain notes. Prices exclude 5% GST.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-violet/30 bg-violet/10 px-3.5 py-2 font-mono text-xs text-crema">
          <Sparkles className="h-4 w-4 text-amber" /> Save 20% vs delivery apps · Code <span className="text-amber font-bold">KAAPI15</span>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <GooeyNav items={catTabs} activeId={activeCat} onChange={setActiveCat} />
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kaapi, chai, Jain, paneer..."
              className="w-full rounded-xl border border-white/10 bg-surface py-2.5 pl-9 pr-3 text-sm text-crema placeholder:text-muted/70 focus:border-violet focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter:
          </span>
          {DIETARY_FILTERS.map((tag) => {
            const active = diet === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setDiet(active ? null : tag)}
                className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-amber bg-amber/20 text-amber"
                    : "border-white/10 bg-surface text-muted hover:text-crema"
                }`}
              >
                {tag}
              </button>
            );
          })}
          {diet && (
            <button type="button" onClick={() => setDiet(null)} className="cursor-pointer px-2 font-mono text-[11px] text-ember hover:underline">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div ref={gridRef} className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <SpotlightCard key={item.id} className="menu-card flex flex-col overflow-hidden" spotlightColor="rgba(124, 107, 255, 0.16)">
            <button type="button" onClick={() => setSelectedItem(item)} className="relative block w-full h-48 overflow-hidden text-left cursor-pointer" aria-label={`View details for ${item.name}`}>
              <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-black/20 to-transparent" />
              {item.soldOut && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/75 font-mono text-xs uppercase tracking-widest text-ember">
                  Sold Out Today
                </div>
              )}
              <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                {/* Indian Veg / Non-Veg Standard Symbol */}
                <span
                  title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                  className={`flex h-5 w-5 items-center justify-center rounded bg-black/75 border ${item.isVeg ? "border-matcha" : "border-ember"}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${item.isVeg ? "bg-matcha" : "bg-ember"}`} />
                </span>
                {item.isJain && (
                  <span className="rounded-full border border-matcha/40 bg-black/75 px-2 py-0.5 font-mono text-[10px] text-matcha backdrop-blur-md">
                    Jain
                  </span>
                )}
                {item.tags.includes("Bestseller") && (
                  <span className="rounded-full border border-amber/40 bg-black/75 px-2 py-0.5 font-mono text-[10px] text-amber backdrop-blur-md">
                    Bestseller
                  </span>
                )}
              </div>
            </button>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <button type="button" onClick={() => setSelectedItem(item)} className="cursor-pointer text-left font-display text-xl text-crema hover:text-[#f5d08a] transition-colors">{item.name}</button>
                <span className="font-mono text-sm font-bold text-amber tabular-nums shrink-0">{formatCurrency(item.price)}</span>
              </div>
              {item.telemetry && <div className="mt-1 font-mono text-[11px] text-violet/90">{item.telemetry}</div>}
              <p className="mt-2 line-clamp-2 text-xs text-muted leading-relaxed">{item.description}</p>
              <div className="mt-auto pt-4 flex gap-2">
                <ClickSpark className="flex-1">
                  <button
                    type="button"
                    disabled={item.soldOut}
                    onClick={() => addToCart(item)}
                    className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl bg-amber py-2.5 text-xs font-bold text-black hover:bg-[#ffcb6d] disabled:opacity-40 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Quick Add
                  </button>
                </ClickSpark>
                <button
                  type="button"
                  disabled={item.soldOut}
                  onClick={() => setSelectedItem(item)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-elevated px-3.5 py-2.5 text-xs font-medium text-crema hover:border-violet disabled:opacity-40 transition-colors"
                >
                  Customize
                </button>
              </div>
            </div>
          </SpotlightCard>
        ))}
      </div>

      <ItemCustomizerModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}