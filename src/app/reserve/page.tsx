"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, CheckCircle2, Clock, Download, MapPin, Sparkles, Users, Wifi } from "lucide-react";
import ReflectiveCard from "@/components/reactbits/ReflectiveCard";
import { ClickSpark, SplitText, SpotlightCard } from "@/components/motion";
import type { FloorZone, Reservation } from "@/lib/types";
import { downloadReservationICS } from "@/lib/utils";
import { SPRINGS } from "@/lib/springs";
import { useQuantzz } from "@/store/useQuantzzStore";

const ZONES: { id: FloorZone; desc: string; vibe: string; perks: string; image: string }[] = [
  {
    id: "Window Bar",
    desc: "Sunlit counter seats overlooking Lane 7, Koregaon Park",
    vibe: "Solo · Kaapi",
    perks: "Natural Light · Barista View",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "Roastery Lounge",
    desc: "Plush low seating beside our drum roaster",
    vibe: "Groups · Vibe",
    perks: "Sofa Seating · Vinyl Acoustics",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "AC Study Booths",
    desc: "Quiet booths built for focused work & calls",
    vibe: "Deep Work",
    perks: "Fast 5G Wi-Fi · Power Sockets",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "Terrace Courtyard",
    desc: "Open-air garden deck with soft string lights",
    vibe: "Evening · Pets OK",
    perks: "Breezy Deck · Evening Music",
    image: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=800&q=80",
  },
];

const TIME_GROUPS = [
  { label: "Morning", slots: ["08:00", "09:30", "10:30", "11:30"] },
  { label: "Afternoon", slots: ["12:30", "14:00", "15:30", "16:30"] },
  { label: "Evening", slots: ["18:00", "19:30", "20:30", "21:30"] },
];

export default function ReservePage() {
  const { tables, settings, createReservation } = useQuantzz();
  const [zone, setZone] = useState<FloorZone>("Window Bar");
  const [selectedTableId, setSelectedTableId] = useState<string>("T-01");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("10:30");
  const [partySize, setPartySize] = useState(2);
  const [occasion, setOccasion] = useState<Reservation["occasion"]>("Casual");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  const zoneTables = tables.filter((t) => t.zone === zone);
  const selectedTable = tables.find((t) => t.id === selectedTableId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createReservation({
      name: name || "Guest",
      email: email || "guest@quantzz.in",
      phone: phone || "+91 98450 00000",
      date,
      time,
      partySize,
      zone,
      tableId: selectedTableId || zoneTables[0]?.id || "T-01",
      occasion,
      notes,
    });
    setConfirmed(res);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/25 bg-[#080d26]/65 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-wider text-indigo-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-sky-300" /> Table Reservations · Live Floor Plan
          </div>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl font-normal tracking-tight text-white">
            Reserve Your <em className="italic text-gradient-rich">Corner</em>.
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-base text-indigo-100/75">
            Choose your atmosphere, pick an exact table, and get instant confirmation synced directly to the cafe host desk.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-[11px] text-indigo-100/80">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300/20 bg-[#080d26]/60 px-3 py-1.5 backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-sky-300" /> Koregaon Park, Pune
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300/20 bg-[#080d26]/60 px-3 py-1.5 backdrop-blur-md">
            <Wifi className="h-3.5 w-3.5 text-violet-300" /> Free 5G Wi-Fi
          </span>
        </div>
      </div>

      {confirmed ? (
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12 rounded-3xl border border-indigo-300/20 bg-[#080d26]/65 p-6 sm:p-12 backdrop-blur-md">
          <div className="lg:col-span-6 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3.5 py-1 font-mono text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> Confirmed at Host Desk
            </div>
            <h2 className="font-display text-4xl sm:text-5xl text-white">
              We&apos;re expecting you, <em className="italic text-indigo-200">{confirmed.name}</em>.
            </h2>
            <p className="text-sm text-indigo-100/75 leading-relaxed">
              Your table <strong className="text-white">{confirmed.tableId}</strong> in the <strong className="text-white">{confirmed.zone}</strong> is held for <strong className="text-white">{confirmed.partySize} guests</strong> on <strong className="text-white">{confirmed.date}</strong> at <strong className="text-white">{confirmed.time}</strong>.
            </p>
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={() => downloadReservationICS(confirmed)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-300 via-violet-300 to-sky-300 px-6 py-3 text-sm font-semibold text-[#050816]"
              >
                <Download className="h-4 w-4" /> Add to Calendar (.ics)
              </button>
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="cursor-pointer rounded-xl border border-indigo-200/25 bg-white/5 px-5 py-3 text-sm text-white hover:bg-white/10"
              >
                Book Another Table
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <ReflectiveCard
              name={confirmed.name}
              role={`${confirmed.zone} · ${confirmed.tableId} · ${confirmed.partySize} Guests`}
              badge={confirmed.occasion}
              status={`${confirmed.time} · Confirmed`}
              statusColor="#34d399"
              idLabel="Reservation Code"
              idValue={confirmed.code}
              theme="dark"
              tint="#a5b4fc"
              metalness={1}
              roughness={0.26}
              shine={1.2}
              glare={0.65}
              width={310}
              height={400}
              radius={24}
            />
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left: Visual Zone + Interactive Floor Plan + Time Picker */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Zones */}
            <section>
              <h2 className="mb-3.5 font-mono text-xs uppercase tracking-widest text-indigo-200/80">
                01 · Choose Your Atmosphere
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {ZONES.map((z) => {
                  const active = zone === z.id;
                  return (
                    <motion.button
                      key={z.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      transition={SPRINGS.snappy}
                      onClick={() => {
                        setZone(z.id);
                        const first = tables.find((t) => t.zone === z.id && t.status === "available") || tables.find((t) => t.zone === z.id);
                        if (first) setSelectedTableId(first.id);
                      }}
                      className={`group relative cursor-pointer overflow-hidden rounded-2xl border text-left transition-all ${
                        active
                          ? "border-violet-300/80 ring-2 ring-violet-400/35 shadow-[0_14px_40px_rgba(91,33,182,0.35)]"
                          : "border-indigo-200/15 hover:border-indigo-200/40"
                      }`}
                    >
                      <div className="relative h-36 overflow-hidden">
                        <img src={z.image} alt={z.id} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-75" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060a1e] via-[#060a1e]/45 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-[#050816]/75 px-2.5 py-0.5 font-mono text-[10px] text-sky-200 backdrop-blur-md">
                          {z.vibe}
                        </span>
                        {active && (
                          <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-violet-400 text-[#050816]">
                            <CheckCircle2 className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                      <div className="bg-[#080d26]/85 p-4 backdrop-blur-md">
                        <div className="font-display text-2xl text-white leading-tight">{z.id}</div>
                        <p className="mt-1 text-xs text-indigo-100/70">{z.desc}</p>
                        <div className="mt-2 font-mono text-[10px] text-violet-200/85">{z.perks}</div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Live Floor Plan */}
            <SpotlightCard className="p-5 sm:p-6 border-indigo-200/15 bg-[#080d26]/65 backdrop-blur-md">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-mono text-xs uppercase tracking-widest text-indigo-200/80">
                  02 · Pick Your Table in <span className="text-white">{zone}</span>
                </h2>
                <div className="flex items-center gap-3 font-mono text-[10px] text-indigo-200/70">
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Open</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-violet-400" /> Selected</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-400/70" /> Busy</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {zoneTables.map((t) => {
                  const busy = t.status === "seated" || t.status === "reserved";
                  const active = selectedTableId === t.id;
                  return (
                    <motion.button
                      key={t.id}
                      type="button"
                      whileTap={{ scale: busy ? 1 : 0.96 }}
                      disabled={busy}
                      onClick={() => setSelectedTableId(t.id)}
                      className={`relative cursor-pointer rounded-2xl border p-4 text-left transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? "border-violet-300 bg-violet-500/20 shadow-[0_0_28px_rgba(139,92,246,0.3)]"
                          : busy
                            ? "border-rose-400/25 bg-rose-950/20"
                            : "border-indigo-200/15 bg-white/[0.03] hover:border-emerald-300/50 hover:bg-emerald-500/10"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="font-bold text-white">{t.label} · {t.id}</span>
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            active ? "bg-violet-300" : busy ? "bg-rose-400" : "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                          }`}
                        />
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 font-mono text-xs text-indigo-100/80">
                        <Users className="h-3.5 w-3.5 text-sky-300" /> {t.seats} seats
                      </div>
                      <div className="mt-1 font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/60">
                        {active ? "Selected" : t.status}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </SpotlightCard>

            {/* Step 3: Time Slots */}
            <SpotlightCard className="p-5 sm:p-6 border-indigo-200/15 bg-[#080d26]/65 backdrop-blur-md space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-widest text-indigo-200/80 flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-sky-300" /> 03 · Select Time Slot
              </h2>
              <div className="space-y-3">
                {TIME_GROUPS.map((grp) => (
                  <div key={grp.label}>
                    <div className="mb-1.5 font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/60">{grp.label}</div>
                    <div className="grid grid-cols-4 gap-2">
                      {grp.slots.map((t) => {
                        const active = time === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTime(t)}
                            className={`cursor-pointer rounded-xl border py-2.5 font-mono text-xs transition-all ${
                              active
                                ? "border-sky-300 bg-gradient-to-r from-violet-400 to-sky-300 font-bold text-[#050816] shadow-lg"
                                : "border-indigo-200/15 bg-white/[0.03] text-indigo-100 hover:border-violet-300/50"
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>

          {/* Right: Sticky Guest Details & Live Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <SpotlightCard className="p-6 sm:p-7 border-indigo-200/20 bg-[#080d26]/75 backdrop-blur-md space-y-5">
              <div className="flex items-center justify-between border-b border-indigo-200/12 pb-4">
                <div>
                  <h2 className="font-display text-3xl text-white">Your Booking</h2>
                  <p className="font-sans text-xs text-indigo-200/80">
                    {zone} · {selectedTable?.label || selectedTableId} · {time}
                  </p>
                </div>
                <Calendar className="h-5 w-5 text-violet-300" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/70">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3 py-2.5 text-xs text-white focus:border-violet-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/70">Guests</label>
                  <select
                    value={partySize}
                    onChange={(e) => setPartySize(Number(e.target.value))}
                    className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3 py-2.5 text-xs text-white focus:border-violet-300 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n} className="bg-[#0b1130]">
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-violet-300 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-violet-300 focus:outline-none"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp / Mobile (+91)"
                  className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2.5 text-sm font-mono text-white placeholder:text-indigo-200/45 focus:border-violet-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-sans text-[11px] font-medium uppercase tracking-wider text-indigo-200/70">Occasion</label>
                <div className="flex flex-wrap gap-1.5">
                  {(["Casual", "Work", "Date", "Birthday", "Adda / Friends", "Meeting"] as const).map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccasion(occ)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs transition-colors ${
                        occasion === occ
                          ? "border-violet-300 bg-violet-400/25 text-white font-medium"
                          : "border-indigo-200/15 bg-white/[0.03] text-indigo-200/75 hover:border-indigo-200/40"
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Special requests (window seat, eggless cake, outlets...)"
                className="w-full rounded-xl border border-indigo-200/20 bg-[#050816]/75 px-3.5 py-2 text-sm text-white placeholder:text-indigo-200/45 focus:border-violet-300 focus:outline-none"
              />

              <ClickSpark className="w-full" sparkColor="#c4b5fd">
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#c4b5fd] via-[#818cf8] to-[#38bdf8] py-3.5 text-sm font-bold text-[#050816] shadow-[0_12px_32px_rgba(129,140,248,0.38)] hover:brightness-105 transition-all"
                >
                  Confirm Reservation · {time}
                </button>
              </ClickSpark>

              <p className="text-center font-mono text-[10px] text-indigo-200/60">
                Free cancellation anytime · Hours: {settings.hoursWeekday}
              </p>
            </SpotlightCard>
          </div>
        </form>
      )}
    </div>
  );
}