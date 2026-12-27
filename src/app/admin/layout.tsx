"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Coffee,
  Flame,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Package,
  Settings,
  Users,
} from "lucide-react";
import { useQuantzz } from "@/store/useQuantzzStore";
import { Aurora } from "@/components/motion";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Live KDS Queue", icon: Flame, badgeKey: "orders" as const },
  { href: "/admin/menu", label: "Menu & 86'd", icon: Coffee },
  { href: "/admin/reservations", label: "Floor & Bookings", icon: CalendarCheck, badgeKey: "res" as const },
  { href: "/admin/inventory", label: "Inventory", icon: Package, badgeKey: "inv" as const },
  { href: "/admin/customers", label: "Customers & CRM", icon: Users },
  { href: "/admin/marketing", label: "Events & Promos", icon: Megaphone },
  { href: "/admin/settings", label: "Cafe Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { adminAuthed, loginAdmin, logoutAdmin, orders, reservations, inventory, settings } = useQuantzz();
  const [pin, setPin] = useState("2026");
  const [error, setError] = useState("");

  const newOrdersCount = orders.filter((o) => o.status === "new").length;
  const pendingResCount = reservations.filter((r) => r.status === "pending").length;
  const lowStockCount = inventory.filter((i) => i.current <= i.reorderAt).length;

  if (!adminAuthed) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4 hairline-grid">
        <Aurora />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/12 bg-surface/90 p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber/40 bg-amber/15 text-amber">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold">Quantzz Admin OS</h1>
              <p className="font-mono text-xs text-muted">Operations & Barista KDS Portal</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!loginAdmin(pin)) setError("Use demo PIN 2026");
              else setError("");
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Demo Staff PIN (pre-filled: 2026)
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-black/50 px-4 py-3 font-mono text-lg tracking-[0.35em] text-center text-crema focus:border-amber focus:outline-none"
              />
              {error && <p className="mt-1.5 text-xs text-ember">{error}</p>}
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-amber py-3 text-sm font-semibold text-black hover:bg-[#f2b86d] transition-colors"
            >
              Enter Demo Dashboard →
            </button>
            <Link href="/" className="block text-center font-mono text-xs text-muted hover:text-crema pt-1">
              ← Back to Storefront
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/[0.08] bg-surface/75 p-4 sticky top-0 h-screen">
        <div className="flex items-center justify-between px-2 py-2">
          <div>
            <div className="font-display text-lg font-bold tracking-tight">
              QUANTZZ <span className="text-amber">OS</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
              <span className={`h-1.5 w-1.5 rounded-full ${settings.isOpen ? "bg-matcha" : "bg-ember"}`} />
              {settings.isOpen ? `LIVE · ${settings.waitMinutes}m wait` : "CLOSED"}
            </div>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1">
          {NAV.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const Icon = item.icon;
            const badge =
              item.badgeKey === "orders"
                ? newOrdersCount
                : item.badgeKey === "res"
                  ? pendingResCount
                  : item.badgeKey === "inv"
                    ? lowStockCount
                    : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-amber/15 text-amber border border-amber/30"
                    : "text-muted hover:bg-white/[0.04] hover:text-crema border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      item.badgeKey === "orders" ? "bg-ember text-black" : "bg-amber/20 text-amber"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/[0.08] pt-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-crema hover:border-amber/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> View Live Storefront
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted hover:text-ember"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out Demo
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Mobile Admin Nav */}
        <div className="flex lg:hidden items-center justify-between border-b border-white/[0.08] bg-surface px-4 py-3 overflow-x-auto gap-3">
          <Link href="/" className="font-mono text-xs text-amber shrink-0">← Site</Link>
          <div className="flex gap-1.5">
            {NAV.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[11px] ${
                    active ? "bg-amber text-black font-semibold" : "bg-elevated text-muted"
                  }`}
                >
                  {item.label.split(" ")[0]}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="p-5 sm:p-8 max-w-7xl mx-auto">{children}</div>
      </div>
    </div>
  );
}
