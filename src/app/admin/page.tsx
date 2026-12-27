"use client";

import React from "react";
import Link from "next/link";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, CalendarCheck, Coffee, Flame, IndianRupee, Power, ShoppingBag, TrendingUp } from "lucide-react";
import { CountUp, SpotlightCard } from "@/components/motion";
import { CATEGORY_SPLIT_DATA, HOURLY_SALES_DATA } from "@/data/seed";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function AdminOverviewPage() {
  const { orders, inventory, reservations, menu, settings, updateSettings } = useQuantzz();
  const totalSales = HOURLY_SALES_DATA.reduce((s, d) => s + d.sales, 0) + orders.reduce((s, o) => s + o.total, 0);
  const activeTickets = orders.filter((o) => o.status === "new" || o.status === "brewing" || o.status === "ready").length;
  const lowStock = inventory.filter((i) => i.current <= i.reorderAt);
  const avgTicket = orders.length ? orders.reduce((s, o) => s + o.total, 0) / orders.length : 380;

  return (
    <div className="space-y-7">
      {/* Friendly Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#f5d08a]">
            Koregaon Park, Pune · Operations Home
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-normal text-white">
            Welcome back to <em className="italic text-[#f5d08a]">{settings.name}</em>
          </h1>
          <p className="mt-1 text-sm text-indigo-100/70">Everything running your cafe today in one simple screen.</p>
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ isOpen: !settings.isOpen })}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
            settings.isOpen
              ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25"
              : "border-rose-400/40 bg-rose-400/15 text-rose-300 hover:bg-rose-400/25"
          }`}
        >
          <Power className="h-4 w-4" />
          {settings.isOpen ? "Cafe is Open (Tap to Pause)" : "Cafe is Closed (Tap to Open)"}
        </button>
      </div>

      {/* 1-Tap Quick Actions Bar */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/admin/orders", title: "Live Orders (KDS)", sub: `${activeTickets} active right now`, icon: Flame, tone: "text-rose-300 bg-rose-500/10 border-rose-400/25" },
          { href: "/admin/menu", title: "Edit Menu & Sold Out", sub: `${menu.filter((m) => m.soldOut).length} marked sold out`, icon: Coffee, tone: "text-[#f5d08a] bg-[#f5d08a]/10 border-[#f5d08a]/25" },
          { href: "/admin/reservations", title: "Tables & Bookings", sub: `${reservations.length} reservations today`, icon: CalendarCheck, tone: "text-sky-300 bg-sky-500/10 border-sky-400/25" },
          { href: "/admin/inventory", title: "Check Low Stock", sub: `${lowStock.length} items need restock`, icon: AlertTriangle, tone: "text-violet-300 bg-violet-500/10 border-violet-400/25" },
        ].map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.href}
              href={a.href}
              prefetch={true}
              className={`rounded-2xl border p-4 transition-transform hover:-translate-y-0.5 ${a.tone}`}
            >
              <Icon className="h-5 w-5" />
              <div className="mt-2.5 text-sm font-semibold text-white">{a.title}</div>
              <div className="mt-0.5 text-xs opacity-80">{a.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Today's Sales", icon: IndianRupee, prefix: "₹", to: totalSales, decimals: 0, note: "+14% vs yesterday", color: "text-[#f5d08a]" },
          { label: "Orders in Queue", icon: Flame, prefix: "", to: activeTickets, decimals: 0, note: "Prep ~" + settings.waitMinutes + " min avg", color: "text-rose-300" },
          { label: "Avg. Bill Value", icon: ShoppingBag, prefix: "₹", to: avgTicket, decimals: 0, note: "Incl. 5% GST", color: "text-emerald-300" },
          { label: "Total Orders Today", icon: TrendingUp, prefix: "", to: orders.length + 142, decimals: 0, note: "UPI + Counter", color: "text-sky-300" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <SpotlightCard key={k.label} className="p-5 bg-[#0b1130]/70 border-indigo-200/15">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-100/70">{k.label}</span>
                <Icon className={`h-4 w-4 ${k.color}`} />
              </div>
              <div className="mt-2 font-display text-3xl text-white">
                <CountUp to={k.to} prefix={k.prefix} decimals={k.decimals} />
              </div>
              <div className={`mt-1 text-xs font-medium ${k.color}`}>{k.note}</div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SpotlightCard className="lg:col-span-8 p-6 bg-[#0b1130]/70 border-indigo-200/15">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-white">Hourly Sales</h2>
            <span className="text-xs text-indigo-100/65">Today (INR)</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_SALES_DATA}>
                <defs>
                  <linearGradient id="auroraGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip contentStyle={{ background: "#0b1130", border: "1px solid rgba(196,181,253,0.25)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="sales" stroke="#a78bfa" strokeWidth={2.5} fill="url(#auroraGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        <SpotlightCard className="lg:col-span-4 p-6 bg-[#0b1130]/70 border-indigo-200/15 flex flex-col">
          <h2 className="font-display text-xl text-white mb-2">Sales by Category</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CATEGORY_SPLIT_DATA} dataKey="value" nameKey="name" innerRadius={48} outerRadius={74} paddingAngle={3}>
                  {CATEGORY_SPLIT_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#0b1130", border: "1px solid rgba(196,181,253,0.25)", borderRadius: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {CATEGORY_SPLIT_DATA.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-indigo-100/80">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.name}
                </span>
                <span className="font-semibold text-white tabular-nums">{c.value}%</span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Bottom Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-6 bg-[#0b1130]/70 border-indigo-200/15">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-white">Recent Customer Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-[#f5d08a] hover:underline">Open KDS →</Link>
          </div>
          <div className="space-y-2.5">
            {orders.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl border border-indigo-200/10 bg-white/[0.03] px-4 py-3">
                <div>
                  <div className="text-sm font-medium text-white">
                    <span className="font-mono text-xs text-[#f5d08a] mr-2">{o.code}</span>
                    {o.customerName}
                  </div>
                  <div className="text-xs text-indigo-100/65 capitalize">{o.items.length} items · {o.mode}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-white tabular-nums">{formatCurrency(o.total)}</div>
                  <div className="text-[11px] font-medium capitalize text-emerald-300">{o.status}</div>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6 bg-[#0b1130]/70 border-indigo-200/15">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-300" /> Items Running Low
            </h2>
            <Link href="/admin/inventory" className="text-xs font-semibold text-[#f5d08a] hover:underline">Restock →</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-emerald-300">Everything is stocked and ready!</p>
          ) : (
            <div className="space-y-2.5">
              {lowStock.map((i) => (
                <div key={i.id} className="flex items-center justify-between rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3">
                  <div>
                    <div className="text-sm font-medium text-white">{i.name}</div>
                    <div className="text-xs text-indigo-100/65">{i.category} · Reorder at {i.reorderAt}{i.unit}</div>
                  </div>
                  <span className="text-sm font-bold text-rose-300 tabular-nums">{i.current}{i.unit}</span>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}