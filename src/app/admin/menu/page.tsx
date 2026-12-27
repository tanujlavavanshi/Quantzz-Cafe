"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CATEGORY_META } from "@/data/seed";
import type { MenuCategory } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function AdminMenuPage() {
  const { menu, toggleSoldOut, addMenuItem, deleteMenuItem } = useQuantzz();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<MenuCategory>("kaapi");
  const [price, setPrice] = useState("220");
  const [desc, setDesc] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMenuItem({
      name: name.trim(),
      category,
      price: Math.max(0.5, parseFloat(price) || 5.0),
      isVeg: true, isJain: true, description: desc.trim() || "House specialty poured fresh to order.",
      tags: ["Pure Veg", "New"],
      image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80",
      gradient: "from-amber-900/50 via-stone-950 to-black",
      customizable: category === "kaapi" || category === "chai" || category === "espresso",
      isBean: category === "roastery",
    });
    setName("");
    setDesc("");
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-amber">Menu & Availability</div>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Manage Menu & 86&apos;d Items</h1>
        <p className="text-xs text-muted mt-1">Toggle any item Sold Out to disable it instantly across the public storefront.</p>
      </div>

      {/* Quick Add */}
      <form onSubmit={handleAdd} className="rounded-2xl border border-white/[0.08] bg-surface p-5 grid gap-3 sm:grid-cols-12 items-end">
        <div className="sm:col-span-3">
          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">Item Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Kesar Elaichi Latte"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-crema focus:border-amber focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MenuCategory)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-crema focus:border-amber focus:outline-none"
          >
            {CATEGORY_META.map((c) => (
              <option key={c.id} value={c.id} className="bg-surface">{c.short}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">Price (₹)</label>
          <input
            type="number"
            step="0.25"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm font-mono text-crema focus:border-amber focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">Description</label>
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Short tasting note..."
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-crema focus:border-amber focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="sm:col-span-2 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber py-2 text-sm font-semibold text-black hover:bg-[#f2b86d]"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </form>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/[0.08] font-mono text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {menu.map((item) => (
              <tr key={item.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover shrink-0" />
                    <div>
                      <div className="font-medium text-crema">{item.name}</div>
                      <div className="text-[11px] text-muted line-clamp-1">{item.tags.join(" · ")}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs uppercase text-muted">{item.category}</td>
                <td className="px-4 py-3 font-mono text-amber">{formatCurrency(item.price)}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSoldOut(item.id)}
                    className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                      item.soldOut
                        ? "border-ember/40 bg-ember/15 text-ember"
                        : "border-matcha/40 bg-matcha/15 text-matcha"
                    }`}
                  >
                    {item.soldOut ? "Sold Out (86'd)" : "Available"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    className="cursor-pointer rounded-lg p-1.5 text-muted hover:text-ember"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
