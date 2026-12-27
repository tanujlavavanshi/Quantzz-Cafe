"use client";

import React, { useState } from "react";
import { Coffee, PackageCheck, RefreshCw } from "lucide-react";
import { ClickSpark, Particles, SplitText, StarBorder, TiltedCard } from "@/components/motion";
import { ItemCustomizerModal } from "@/components/storefront/ItemCustomizerModal";
import type { MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function RoasteryPage() {
  const { menu, addToCart } = useQuantzz();
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const items = menu.filter((m) => m.category === "roastery");

  return (
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-surface p-8 sm:p-14 mb-12">
        <Particles count={44} />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-matcha/30 bg-matcha/10 px-3 py-1 font-mono text-xs text-matcha">
            <RefreshCw className="h-3.5 w-3.5" /> Small-Batch Weekly Roasts
          </div>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl font-bold tracking-tight">
            <SplitText text="Quantzz Roastery Lab." />
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
            Direct-trade micro-lots roasted every Tuesday & Friday. Subscribe for 15% off every bag, custom grind settings, and zero commitment.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <TiltedCard key={item.id} maxTilt={7} className="border border-white/[0.08] bg-surface">
            <div className="flex h-full flex-col">
              <div className="relative h-56 overflow-hidden">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-black/25 to-transparent" />
                {item.isBean && (
                  <span className="absolute left-3 top-3 rounded-full border border-matcha/40 bg-black/75 px-2.5 py-0.5 font-mono text-[10px] text-matcha backdrop-blur-md">
                    Subscribe -15%
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-lg font-semibold">{item.name}</h3>
                <div className="mt-1 font-mono text-sm font-semibold text-amber">{formatCurrency(item.price)}</div>
                {item.origin && (
                  <div className="mt-2 rounded-lg border border-white/[0.06] bg-black/30 p-2 font-mono text-[10px] text-muted space-y-0.5">
                    <div>Origin: <span className="text-crema">{item.origin}</span></div>
                    <div>Process: <span className="text-crema">{item.process}</span></div>
                    <div>Altitude: <span className="text-crema">{item.altitude}</span></div>
                  </div>
                )}
                <p className="mt-2 text-xs text-muted line-clamp-2">{item.description}</p>
                <div className="mt-auto pt-4">
                  <ClickSpark className="w-full">
                    <button
                      type="button"
                      onClick={() => (item.customizable ? setSelected(item) : addToCart(item))}
                      className="w-full cursor-pointer rounded-xl bg-amber/15 border border-amber/35 py-2.5 text-xs font-semibold text-amber hover:bg-amber hover:text-black transition-colors"
                    >
                      {item.isBean ? "Select Grind & Plan" : "Add to Bag"}
                    </button>
                  </ClickSpark>
                </div>
              </div>
            </div>
          </TiltedCard>
        ))}
      </div>

      <StarBorder className="mt-14" innerClassName="p-8 sm:p-10">
        <div className="grid gap-6 sm:grid-cols-3 text-center">
          <div>
            <Coffee className="mx-auto h-6 w-6 text-amber" />
            <h3 className="mt-2 font-display text-lg font-semibold">Custom Grind Match</h3>
            <p className="mt-1 text-xs text-muted">Espresso, V60, Chemex, French Press, Cold Brew or Whole Bean.</p>
          </div>
          <div>
            <RefreshCw className="mx-auto h-6 w-6 text-matcha" />
            <h3 className="mt-2 font-display text-lg font-semibold">Pause Anytime</h3>
            <p className="mt-1 text-xs text-muted">Weekly, bi-weekly or monthly drops with zero lock-in.</p>
          </div>
          <div>
            <PackageCheck className="mx-auto h-6 w-6 text-cobalt" />
            <h3 className="mt-2 font-display text-lg font-semibold">Roast Date Stamped</h3>
            <p className="mt-1 text-xs text-muted">Every bag leaves our Arts District roastery within 48 hours of drop.</p>
          </div>
        </div>
      </StarBorder>

      <ItemCustomizerModal item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
