"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  Coffee,
  Flame,
  Home,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useQuantzz } from "@/store/useQuantzzStore";
import { formatCurrency, summarizeModifiers } from "@/lib/utils";
import { SPRINGS } from "@/lib/springs";
import { Dock, Noise } from "@/components/motion";
import { BaristaAIChat } from "@/components/storefront/BaristaAIChat";
import Grainient from "@/components/reactbits/Grainient";

const NAV_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/roastery", label: "Roastery" },
  { href: "/reserve", label: "Reserve" },
  { href: "/events", label: "Events" },
  { href: "/order", label: "Order" },
];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const { settings, cart, cartCount, cartSubtotal, cartOpen, setCartOpen, updateCartQty, removeFromCart, toast } =
    useQuantzz();

  return (
    <div className="min-h-screen text-crema relative">
      {!isAdmin && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <Grainient colors={["#050816", "#0b1130", "#1e1b6e", "#5b21b6", "#38bdf8"]} angle={48} flow={1.0} silk={0.35} speed={0.55} stir={0.9} interactive={true} clickSwirl={true} grainAmount={0.045} grainAnimated={false} contrast={1.08} saturation={1.08} dpr={0.75} />
          <div className="absolute inset-0 bg-[#050816]/42" />
        </div>
      )}
      

      {!isAdmin && (
        <>
          {settings.announcement && (
            <div className="border-b border-white/[0.06] bg-amber/[0.08] px-4 py-1.5 text-center font-sans text-xs font-medium text-[#f5d08a]">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-amber align-middle animate-pulse" />
              {settings.announcement}
            </div>
          )}

          <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050816]/72 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
              <div className="flex items-center gap-4">
                <Link href="/" className="flex items-center gap-2.5 group">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber/40 bg-amber/15 text-amber font-display font-bold text-sm group-hover:bg-amber group-hover:text-black transition-colors">
                    Q
                  </span>
                  <span className="font-display text-lg font-bold tracking-tight">
                    QUANTZZ<span className="text-amber">.</span>
                  </span>
                </Link>

                <div className="hidden md:flex items-center gap-2 rounded-full border border-white/[0.08] bg-surface px-2.5 py-1 font-sans text-xs font-medium">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      settings.isOpen ? "bg-matcha shadow-[0_0_8px_#6fe3a4]" : "bg-ember"
                    }`}
                  />
                  <span className={settings.isOpen ? "text-matcha" : "text-ember"}>
                    {settings.isOpen ? "OPEN" : "CLOSED"}
                  </span>
                  <span className="text-white/20">|</span>
                  <span className="text-muted">~{settings.waitMinutes}m wait</span>
                </div>
              </div>

              <nav className="hidden md:flex items-center gap-1">
                {NAV_LINKS.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      prefetch={true}
                      key={link.href}
                      href={link.href}
                      className={`rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
                        active ? "bg-white/[0.08] text-amber" : "text-muted hover:text-crema"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2.5">
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-surface px-3 py-1.5 font-sans text-xs font-semibold text-crema/95 hover:border-amber/50 hover:text-amber transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-amber" />
                  Admin Demo
                </Link>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="relative inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#f5d08a] to-[#c4b5fd] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#050816] hover:brightness-105 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="hidden sm:inline">Bag</span>
                  <span className="tabular-nums font-mono rounded-md bg-black/15 px-1.5 py-0.5 text-xs">
                    {cartCount}
                  </span>
                </button>
              </div>
            </div>
          </header>
        </>
      )}

      <main className="relative z-10">{children}</main>

      {!isAdmin && (
        <>
          <footer className="mt-20 border-t border-white/[0.08] relative z-10 bg-[#050816]/78 backdrop-blur-md pb-28 pt-14">
            <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-4">
              <div className="md:col-span-2">
                <div className="font-display text-3xl font-bold tracking-tight">
                  QUANTZZ<span className="text-amber">.</span>
                </div>
                <p className="mt-2 max-w-md text-sm text-muted">
                  {settings.tagline} Specialty Pune's specialty filter kaapi bar, Chikmagalur & Araku micro-lot roastery, kulhad chai & pure veg/Jain kitchen in Koregaon Park.
                </p>
                <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs text-muted">
                  <span className="rounded-lg border border-white/[0.08] bg-black/30 px-2.5 py-1">
                    Wi-Fi: {settings.wifiName}
                  </span>
                  <span className="rounded-lg border border-white/[0.08] bg-black/30 px-2.5 py-1">
                    {settings.address}
                  </span>
                </div>
              </div>
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-amber">Hours</h4>
                <div className="mt-3 space-y-1.5 text-sm text-muted font-mono">
                  <div>Mon–Fri: {settings.hoursWeekday}</div>
                  <div>Sat–Sun: {settings.hoursWeekend}</div>
                  <div className="pt-2 text-xs text-crema/70">{settings.phone}</div>
                  <div className="text-xs text-crema/70">{settings.email}</div>
                </div>
              </div>
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-amber">Explore</h4>
                <ul className="mt-3 space-y-2 text-sm text-muted">
                  <li><Link href="/menu" className="hover:text-crema">Interactive Menu</Link></li>
                  <li><Link href="/roastery" className="hover:text-crema">Roastery & Subscriptions</Link></li>
                  <li><Link href="/reserve" className="hover:text-crema">Reserve a Table</Link></li>
                  <li><Link href="/events" className="hover:text-crema">Events & Catering</Link></li>
                  <li><Link href="/admin" className="text-amber hover:underline">Open Admin Dashboard →</Link></li>
                </ul>
              </div>
            </div>
            <div className="mx-auto mt-10 max-w-7xl border-t border-white/[0.06] px-6 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-xs text-muted">
              <span>© {new Date().getFullYear()} Quantzz Cafe & Roastery. All rights reserved.</span>
              <span>GSTIN: 27AAACQ4208F1Z5 · Pune, MH · UPI Accepted (GPay / PhonePe / Paytm)</span>
            </div>
          </footer>

          <BaristaAIChat />
          <Dock
            items={[
              { label: "Home", href: "/", icon: <Home className="h-4 w-4" /> },
              { label: "Menu", href: "/menu", icon: <UtensilsCrossed className="h-4 w-4" /> },
              { label: "Roastery", href: "/roastery", icon: <Coffee className="h-4 w-4" /> },
              { label: "Reserve", href: "/reserve", icon: <CalendarCheck className="h-4 w-4" /> },
              { label: "Events", href: "/events", icon: <Flame className="h-4 w-4" /> },
              { label: "Order", href: "/order", icon: <ShoppingBag className="h-4 w-4" />, badge: cartCount },
              { label: "Admin", href: "/admin", icon: <ShieldCheck className="h-4 w-4" /> },
            ]}
          />
        </>
      )}

      {/* Slide-over Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={SPRINGS.velvet}
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold">Your Quantzz Bag</h2>
                  <p className="font-mono text-xs text-muted">{cartCount} item{cartCount === 1 ? "" : "s"} ready for the bar</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="cursor-pointer rounded-lg border border-white/10 p-2 text-muted hover:text-crema"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {cart.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-muted">
                    <ShoppingBag className="h-10 w-10 mb-3 opacity-30" />
                    <p className="font-medium text-crema/80">Your bag is empty</p>
                    <p className="mt-1 text-xs">Explore signature pours, pour-overs & pastries.</p>
                    <Link
                      href="/menu"
                      onClick={() => setCartOpen(false)}
                      className="mt-5 rounded-xl bg-amber px-4 py-2 text-xs font-semibold text-black"
                    >
                      Browse Menu
                    </Link>
                  </div>
                ) : (
                  cart.map((item) => (
                    <motion.div
                      layout
                      key={item.cartId}
                      className="flex gap-3 rounded-xl border border-white/[0.08] bg-elevated/70 p-3"
                    >
                      <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate text-sm font-medium text-crema">{item.name}</h3>
                          <span className="font-mono text-xs text-amber tabular-nums">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted line-clamp-2">{summarizeModifiers(item.modifiers)}</p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 p-0.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.cartId, -1)}
                              className="cursor-pointer p-1 text-muted hover:text-crema"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center font-mono text-xs tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.cartId, 1)}
                              className="cursor-pointer p-1 text-muted hover:text-crema"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartId)}
                            className="cursor-pointer p-1 text-muted hover:text-ember"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-white/[0.08] p-5 space-y-3 bg-canvas/80">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-mono text-base font-semibold text-crema tabular-nums">
                      {formatCurrency(cartSubtotal)}
                    </span>
                  </div>
                  <Link
                    href="/order"
                    onClick={() => setCartOpen(false)}
                    className="flex w-full items-center justify-center rounded-xl bg-amber py-3 text-sm font-semibold text-black hover:bg-[#f2b86d] transition-colors"
                  >
                    Proceed to Checkout →
                  </Link>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Global Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={SPRINGS.bouncy}
            className={`fixed right-5 top-20 z-[60] rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-md ${
              toast.tone === "matcha"
                ? "border-matcha/40 bg-[#0d1912]/90"
                : toast.tone === "ember"
                  ? "border-ember/40 bg-[#1c0f0c]/90"
                  : "border-amber/40 bg-[#17130d]/90"
            }`}
          >
            <div className="text-sm font-semibold text-crema">{toast.title}</div>
            {toast.subtitle && <div className="mt-0.5 text-xs text-muted">{toast.subtitle}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
