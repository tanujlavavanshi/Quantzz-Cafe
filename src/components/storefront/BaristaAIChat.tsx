"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Send, Sparkles, X } from "lucide-react";
import { SPRINGS } from "@/lib/springs";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

interface ChatMsg {
  role: "user" | "ai";
  text: string;
  ids?: string[];
  source?: string;
}

const QUICK_PROMPTS = [
  "Best cold drink for summer?",
  "Jain food & drink combo",
  "Monsoon chai snack",
  "Sweet dessert pairing",
];

export function BaristaAIChat() {
  const { menu, addToCart } = useQuantzz();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "ai",
      text: "Namaste! I'm your Quantzz Barista AI. Tell me your mood, cravings (Veg / Jain / Cold / Chai), and I'll pick your perfect order!",
      ids: ["chikmagalur-kaapi", "kesar-pistachio-latte"],
    },
  ]);

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/barista-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.reply, ids: data.recommendedIds, source: data.source },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Oops! Try asking for chai, cold kaapi, or Jain options." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-20 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-violet/50 bg-gradient-to-r from-violet to-[#5c4ae8] px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_0_32px_rgba(124,107,255,0.45)] hover:scale-105 transition-transform"
        aria-label="Open Barista AI"
      >
        <Sparkles className="h-4 w-4 text-amber" />
        <span className="hidden sm:inline">Ask Barista AI</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={SPRINGS.bouncy}
            className="fixed bottom-32 right-4 sm:bottom-20 sm:right-5 z-50 flex h-[470px] w-[min(92vw,370px)] flex-col overflow-hidden rounded-3xl border border-violet/35 bg-[#0c0f1a]/95 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-gradient-to-r from-violet/25 to-amber/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet/30 text-amber">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-display text-sm font-bold text-crema">Quantzz Barista AI</div>
                  <div className="font-mono text-[10px] text-matcha">Gemini-ready · Live Menu Picker</div>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="cursor-pointer rounded-lg p-1.5 text-muted hover:text-crema">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-violet text-white"
                        : "border border-white/[0.08] bg-elevated text-crema/95"
                    }`}
                  >
                    {m.text.replace(/\*\*/g, "")}
                  </div>
                  {m.ids && m.ids.length > 0 && (
                    <div className="mt-2 w-full space-y-1.5">
                      {m.ids.map((id) => {
                        const item = menu.find((x) => x.id === id);
                        if (!item) return null;
                        return (
                          <div key={id} className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-black/40 p-2">
                            <img src={item.image} alt={item.name} className="h-9 w-9 rounded-lg object-cover shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-medium text-crema">{item.name}</div>
                              <div className="font-mono text-[10px] text-amber">{formatCurrency(item.price)}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToCart(item)}
                              className="cursor-pointer rounded-lg bg-amber/20 border border-amber/40 px-2 py-1 text-[10px] font-semibold text-amber hover:bg-amber hover:text-black inline-flex items-center gap-1"
                            >
                              <Plus className="h-3 w-3" /> Add
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-xs font-mono text-muted animate-pulse">Brewing recommendation...</div>
              )}
            </div>

            <div className="border-t border-white/[0.08] p-3 space-y-2 bg-canvas/70">
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => send(p)}
                    className="shrink-0 cursor-pointer rounded-full border border-white/10 bg-elevated px-2.5 py-1 text-[10px] text-muted hover:border-amber/40 hover:text-crema"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask e.g. Jain breakfast or cold coffee..."
                  className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-crema focus:border-violet focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-violet px-3 py-2 text-white hover:opacity-90"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}