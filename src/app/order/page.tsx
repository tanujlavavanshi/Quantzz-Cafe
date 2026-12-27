"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { ClickSpark, ElasticSlider, SplitText, SpotlightCard } from "@/components/motion";
import type { OrderMode, OrderStatus, PaymentMethod } from "@/lib/types";
import { buildWhatsAppOrderLink, formatCurrency, summarizeModifiers } from "@/lib/utils";
import { SPRINGS } from "@/lib/springs";
import { useQuantzz } from "@/store/useQuantzzStore";

const STATUS_STEPS: { id: OrderStatus; label: string; desc: string }[] = [
  { id: "new", label: "Received", desc: "Ticket at bar KDS" },
  { id: "brewing", label: "Brewing", desc: "Kaapi & kitchen prepping" },
  { id: "ready", label: "Ready", desc: "Collect at counter" },
  { id: "completed", label: "Served", desc: "Enjoy your Quantzz!" },
];

const MODE_META: { id: OrderMode; label: string; sub: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "pickup", label: "Counter Pickup", sub: "Zero fee · Fastest", icon: Store },
  { id: "dine-in", label: "Dine-In (QR)", sub: "Served to your table", icon: UtensilsCrossed },
  { id: "delivery", label: "Direct Delivery", sub: "Save 20% vs apps", icon: Truck },
];

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; badge: string }[] = [
  { id: "upi-gpay", label: "GPay UPI", badge: "0% Fee" },
  { id: "upi-phonepe", label: "PhonePe", badge: "Instant" },
  { id: "upi-paytm", label: "Paytm UPI", badge: "Fast" },
  { id: "upi-qr", label: "Scan UPI QR", badge: "Any App" },
  { id: "counter-cash", label: "Pay at Counter", badge: "Cash/Card" },
];

export default function OrderPage() {
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    placeOrder,
    orders,
    activeOrderId,
    promos,
    settings,
  } = useQuantzz();

  const [mode, setMode] = useState<OrderMode>("pickup");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi-gpay");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [email, setEmail] = useState("");
  const [gstin, setGstin] = useState("");
  const [tableNumber, setTableNumber] = useState("T-04");
  const [address, setAddress] = useState("");
  const [slot, setSlot] = useState(`ASAP (~${settings.waitMinutes} min)`);
  const [tipPct, setTipPct] = useState(5);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string>("");
  const [promoError, setPromoError] = useState("");

  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0];
  const promoObj = promos.find((p) => p.code === appliedPromo && p.active && cartSubtotal >= p.minOrder);
  const discount = promoObj
    ? promoObj.type === "percent"
      ? +((cartSubtotal * promoObj.value) / 100).toFixed(2)
      : Math.min(promoObj.value, cartSubtotal)
    : 0;
  const deliveryFee = mode === "delivery" && cart.length > 0 ? settings.deliveryFee : 0;
  const taxable = Math.max(0, cartSubtotal - discount);
  const cgst = +(taxable * 0.025).toFixed(2);
  const sgst = +(taxable * 0.025).toFixed(2);
  const tip = +((taxable * tipPct) / 100).toFixed(2);
  const total = +(taxable + cgst + sgst + tip + deliveryFee).toFixed(2);

  const handleApplyPromo = (codeOverride?: string) => {
    const clean = (codeOverride ?? promoInput).trim().toUpperCase();
    const found = promos.find((p) => p.code === clean && p.active);
    if (!found) {
      setPromoError("Invalid code — try KAAPI15, NAMASTE50 or CHAI10");
      return;
    }
    if (cartSubtotal < found.minOrder) {
      setPromoError(`Minimum order of ${formatCurrency(found.minOrder)} required`);
      return;
    }
    setPromoError("");
    setPromoInput(clean);
    setAppliedPromo(clean);
  };

  const handlePlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    placeOrder({
      customerName: name || "Guest",
      customerPhone: phone,
      customerEmail: email,
      gstin: gstin || undefined,
      paymentMethod,
      mode,
      tableNumber: mode === "dine-in" ? tableNumber : undefined,
      deliveryAddress: mode === "delivery" ? address : undefined,
      scheduledFor: slot,
      tipPercent: tipPct,
      promoCode: appliedPromo,
    });
  };

  const stepIndex = activeOrder ? Math.max(0, STATUS_STEPS.findIndex((s) => s.id === activeOrder.status)) : 0;
  const progressPct = ((stepIndex + 1) / STATUS_STEPS.length) * 100;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#f5d08a]/30 bg-[#070b22]/70 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-wider text-[#f5d08a] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" /> UPI Checkout · 5% GST Invoice
          </div>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl font-normal tracking-tight text-white">
            Direct <em className="italic text-gradient-gold">Cafe</em> Checkout.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-indigo-100/75">
            Fast mobile ordering synced straight to our Barista KDS — with instant WhatsApp status updates.
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 font-sans text-xs font-semibold text-emerald-300 backdrop-blur-md">
          Save ~20% vs delivery apps · Zero hidden fees
        </div>
      </div>

      {/* Live Animated Order Tracker */}
      {activeOrder && (
        <SpotlightCard className="p-6 sm:p-8 border-[#f5d08a]/25 bg-[#070b22]/72 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-200/12">
            <div>
              <div className="flex items-center gap-2 font-sans text-xs font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                LIVE BARISTA KDS SYNC
              </div>
              <h2 className="mt-1 font-display text-3xl text-white">
                Ticket <span className="text-[#f5d08a] italic">{activeOrder.code}</span> · {activeOrder.customerName}
              </h2>
              <p className="text-sm text-indigo-100/85 mt-1 font-sans capitalize font-medium">
                {activeOrder.mode} {activeOrder.tableNumber ? `(${activeOrder.tableNumber})` : ""} · {activeOrder.scheduledFor} ·{" "}
                <span className="text-[#f5d08a]">{formatCurrency(activeOrder.total)}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={buildWhatsAppOrderLink(activeOrder, settings.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/15 px-4 py-2.5 font-sans text-xs font-semibold text-emerald-300 hover:bg-emerald-400 hover:text-[#050816] transition-colors"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Updates
              </a>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-[#f5d08a]/35 bg-[#f5d08a]/12 px-4 py-2.5 font-sans text-xs font-semibold text-[#f5d08a] hover:bg-[#f5d08a] hover:text-[#050816] transition-colors"
              >
                <ShieldCheck className="h-4 w-4" /> Advance in Admin KDS →
              </Link>
            </div>
          </div>

          {/* Animated Progress Bar */}
          <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#f5d08a] via-[#c4b5fd] to-[#38bdf8]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={SPRINGS.velvet}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            {STATUS_STEPS.map((st, idx) => {
              const done = idx <= stepIndex;
              const current = idx === stepIndex;
              return (
                <motion.div
                  key={st.id}
                  animate={{ scale: current ? 1.02 : 1 }}
                  transition={SPRINGS.bouncy}
                  className={`rounded-2xl border p-4 transition-colors ${
                    current
                      ? "border-[#f5d08a]/70 bg-[#f5d08a]/12"
                      : done
                        ? "border-emerald-400/35 bg-emerald-400/8"
                        : "border-indigo-200/10 bg-white/[0.02] opacity-55"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/70">Step 0{idx + 1}</span>
                    {done && <CheckCircle2 className={`h-4 w-4 ${current ? "text-[#f5d08a]" : "text-emerald-300"}`} />}
                  </div>
                  <div className="mt-2 font-display text-xl text-white">{st.label}</div>
                  <div className="mt-0.5 text-xs text-indigo-200/70">{st.desc}</div>
                </motion.div>
              );
            })}
          </div>
        </SpotlightCard>
      )}

      {/* Main Checkout Grid */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <form onSubmit={handlePlace} className="lg:col-span-7 space-y-6">
          <SpotlightCard className="p-6 border-indigo-200/15 bg-[#070b22]/68 backdrop-blur-md space-y-5">
            <h2 className="font-display text-2xl text-white">
              <span className="text-[#f5d08a] font-mono text-xs mr-2">01</span>Order Mode &amp; Details
            </h2>

            <div className="grid gap-3 sm:grid-cols-3">
              {MODE_META.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-[#f5d08a]/75 bg-[#f5d08a]/14 shadow-[0_8px_24px_rgba(245,208,138,0.16)]"
                        : "border-indigo-200/15 bg-white/[0.03] hover:border-indigo-200/40"
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${active ? "text-[#f5d08a]" : "text-indigo-200/70"}`} />
                    <div className="mt-2 text-sm font-semibold text-white">{m.label}</div>
                    <div className="text-[11px] text-indigo-200/65">{m.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75">Full Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/40 focus:border-[#f5d08a] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75">WhatsApp / Mobile</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98450 00000" className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#f5d08a] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75">Email (GST Bill)</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aarav@company.in" className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/40 focus:border-[#f5d08a] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75">GSTIN (Optional)</label>
                <input value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} placeholder="27AAACQ4208F1Z5" className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm font-mono uppercase text-white placeholder:text-indigo-200/40 focus:border-[#f5d08a] focus:outline-none" />
              </div>
            </div>

            {mode === "dine-in" && (
              <div>
                <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75">Table Number</label>
                <select value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white focus:border-[#f5d08a] focus:outline-none">
                  {["T-01", "T-02", "T-03", "T-04", "T-05", "T-06", "T-07", "T-08", "T-09", "T-10"].map((t) => (
                    <option key={t} value={t} className="bg-[#0b1130]">{t}</option>
                  ))}
                </select>
              </div>
            )}

            {mode === "delivery" && (
              <div>
                <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#f5d08a]" /> Delivery Address &amp; Landmark
                </label>
                <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Flat, Road, Landmark, Pincode..." className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white focus:border-[#f5d08a] focus:outline-none" />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-sky-300" /> Pickup / Prep Slot
              </label>
              <div className="flex flex-wrap gap-2">
                {[`ASAP (~${settings.waitMinutes} min)`, "In 20 min", "In 45 min", "Tomorrow 8:30 AM"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSlot(s)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                      slot === s
                        ? "border-[#f5d08a] bg-[#f5d08a]/20 text-[#f5d08a]"
                        : "border-indigo-200/15 bg-white/[0.03] text-indigo-200/75"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6 border-indigo-200/15 bg-[#070b22]/68 backdrop-blur-md space-y-5">
            <h2 className="font-display text-2xl text-white flex items-center gap-2">
              <span className="text-[#f5d08a] font-mono text-xs">02</span>
              <Smartphone className="h-5 w-5 text-sky-300" /> UPI &amp; Payment
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PAYMENT_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaymentMethod(p.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                    paymentMethod === p.id
                      ? "border-[#f5d08a]/80 bg-[#f5d08a]/14 text-white"
                      : "border-indigo-200/15 bg-white/[0.03] text-indigo-200/75 hover:border-indigo-200/40"
                  }`}
                >
                  <div className="text-xs font-semibold">{p.label}</div>
                  <div className="font-mono text-[10px] text-[#f5d08a] mt-0.5">{p.badge}</div>
                </button>
              ))}
            </div>
            {paymentMethod.startsWith("upi") && (
              <div className="flex items-center gap-4 rounded-2xl border border-[#f5d08a]/25 bg-[#050816]/75 p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white text-black shadow-lg">
                  <QrCode className="h-12 w-12" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs text-white">UPI ID: <span className="text-[#f5d08a]">{settings.upiId}</span></div>
                  <div className="text-[11px] text-indigo-200/70 mt-0.5">Demo showcase mode — no real money is debited.</div>
                </div>
              </div>
            )}

            <ElasticSlider label="Barista Tip (Optional)" value={tipPct} min={0} max={20} step={5} unit="%" onChange={setTipPct} />

            {/* Quick Promo Pills */}
            <div className="space-y-2.5">
              <label className="block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/75 flex items-center gap-1">
                <Tag className="h-3.5 w-3.5 text-[#f5d08a]" /> Promo Code
              </label>
              <div className="flex gap-2">
                <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Enter code" className="flex-1 rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 font-mono text-sm uppercase text-white focus:border-[#f5d08a] focus:outline-none" />
                <button type="button" onClick={() => handleApplyPromo()} className="cursor-pointer rounded-xl border border-[#f5d08a]/50 bg-[#f5d08a]/15 px-5 py-2 text-xs font-semibold text-[#f5d08a] hover:bg-[#f5d08a] hover:text-[#050816] transition-colors">
                  Apply
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {promos.filter((p) => p.active).slice(0, 4).map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => handleApplyPromo(p.code)}
                    className="cursor-pointer rounded-full border border-[#f5d08a]/25 bg-[#f5d08a]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#f5d08a] hover:bg-[#f5d08a]/25"
                  >
                    {p.code}
                  </button>
                ))}
              </div>
              {promoError && <p className="text-xs text-rose-400">{promoError}</p>}
              {appliedPromo && !promoError && (
                <p className="font-sans text-xs font-semibold text-emerald-300">Applied {appliedPromo} (-{formatCurrency(discount)})</p>
              )}
            </div>
          </SpotlightCard>
        </form>

        {/* Sticky GST Bill Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <SpotlightCard className="p-6 sm:p-7 border-[#f5d08a]/25 bg-[#070b22]/78 backdrop-blur-md space-y-5">
            <h2 className="font-display text-2xl text-white flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#f5d08a]" /> Bill Summary <span className="font-mono text-xs text-indigo-200/70">(INR)</span>
            </h2>

            {cart.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-indigo-200/20 p-8 text-center">
                <p className="text-sm text-indigo-100/75">Your bag is empty.</p>
                <Link href="/menu" className="mt-4 inline-block rounded-xl bg-gradient-to-r from-[#f5d08a] to-[#c4b5fd] px-5 py-2.5 text-xs font-bold text-[#050816]">
                  Explore Indian Menu
                </Link>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((c) => (
                  <div key={c.cartId} className="flex items-start gap-3 rounded-xl border border-indigo-200/12 bg-white/[0.03] p-3">
                    <img src={c.image} alt={c.name} className="h-12 w-12 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-white">{c.name}</span>
                        <span className="font-mono text-xs font-semibold text-[#f5d08a]">{formatCurrency(c.unitPrice * c.quantity)}</span>
                      </div>
                      <p className="text-[11px] text-indigo-200/70 line-clamp-1">{summarizeModifiers(c.modifiers)}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-1 rounded-md border border-indigo-200/15 bg-[#050816]/60 px-1">
                          <button type="button" onClick={() => updateCartQty(c.cartId, -1)} className="cursor-pointer p-1 text-indigo-200/70 hover:text-white"><Minus className="h-3 w-3" /></button>
                          <span className="w-5 text-center font-mono text-xs text-white">{c.quantity}</span>
                          <button type="button" onClick={() => updateCartQty(c.cartId, 1)} className="cursor-pointer p-1 text-indigo-200/70 hover:text-white"><Plus className="h-3 w-3" /></button>
                        </div>
                        <button type="button" onClick={() => removeFromCart(c.cartId)} className="cursor-pointer text-indigo-200/60 hover:text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 border-t border-indigo-200/12 pt-4 text-sm font-mono">
              <div className="flex justify-between text-indigo-200/75"><span>Item Total</span><span>{formatCurrency(cartSubtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-emerald-300"><span>Promo ({appliedPromo})</span><span>-{formatCurrency(discount)}</span></div>}
              {deliveryFee > 0 && <div className="flex justify-between text-indigo-200/75"><span>Direct Delivery</span><span>{formatCurrency(deliveryFee)}</span></div>}
              <div className="flex justify-between text-indigo-200/75"><span>CGST (2.5%)</span><span>{formatCurrency(cgst)}</span></div>
              <div className="flex justify-between text-indigo-200/75"><span>SGST (2.5%)</span><span>{formatCurrency(sgst)}</span></div>
              {tip > 0 && <div className="flex justify-between text-indigo-200/75"><span>Barista Tip ({tipPct}%)</span><span>{formatCurrency(tip)}</span></div>}
              <div className="flex justify-between border-t border-indigo-200/15 pt-3 text-base font-bold text-white">
                <span>Grand Total</span>
                <span className="text-[#f5d08a] tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            <ClickSpark className="w-full" sparkColor="#f5d08a">
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handlePlace}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5d08a] via-[#d4a44d] to-[#c4b5fd] py-3.5 text-sm font-bold text-[#050816] shadow-[0_12px_32px_rgba(245,208,138,0.35)] hover:brightness-105 disabled:opacity-40 transition-all"
              >
                <Flame className="h-4 w-4" /> Place Demo Order · {formatCurrency(total)}
              </button>
            </ClickSpark>
            <p className="text-center font-mono text-[10px] text-indigo-200/60">
              GSTIN: {settings.gstNumber} · Syncs live to /admin/orders
            </p>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}