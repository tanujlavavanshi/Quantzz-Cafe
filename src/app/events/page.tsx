"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, CheckCircle2, Clock, MapPin, Send, Sparkles, Ticket, Users } from "lucide-react";
import { ClickSpark, GooeyNav, SplitText, SpotlightCard } from "@/components/motion";
import { SPRINGS } from "@/lib/springs";
import { useQuantzz } from "@/store/useQuantzzStore";

const CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "Cupping", label: "Cuppings" },
  { id: "Indie Live", label: "Indie Live" },
  { id: "Workshop", label: "Workshops" },
];

const CATERING_PACKAGES = [
  { name: "Live Filter Kaapi & Chai Cart", price: "₹14,999", desc: "2 baristas, brass dabara counter, 100 cups" },
  { name: "Eggless Bakery & Bun Maska Box", price: "₹2,800", desc: "24 warm buns, nankhatai & samosa puffs" },
  { name: "Cold Kaapi & Kulhad Station", price: "₹9,500", desc: "Chilled jaggery kaapi & spiced chai dispensers" },
];

export default function EventsPage() {
  const { events, rsvpEvent, submitCatering } = useQuantzz();
  const [cat, setCat] = useState("all");
  const [contactName, setContactName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("2027-01-20");
  const [guests, setGuests] = useState(40);
  const [pkg, setPkg] = useState("Live Filter Kaapi & Chai Cart");
  const [notes, setNotes] = useState("");
  const [sent, setSent] = useState(false);

  const visibleEvents = useMemo(
    () => (cat === "all" ? events : events.filter((e) => e.category === cat)),
    [cat, events]
  );

  const handleCatering = (e: React.FormEvent) => {
    e.preventDefault();
    submitCatering({ contactName, company, email, date, guests, packageName: pkg, notes });
    setSent(true);
    setContactName("");
    setCompany("");
    setEmail("");
    setNotes("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16 space-y-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#f5d08a]/30 bg-[#070b22]/70 px-3.5 py-1 text-xs font-medium text-[#f5d08a] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" /> Koregaon Park, Pune · Community &amp; Live Sessions
          </div>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl font-normal tracking-tight text-white">
            <SplitText text="Evenings at" />{" "}
            <em className="italic text-gradient-gold">Quantzz Pune</em>.
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-base text-indigo-100/80 leading-relaxed">
            Weekend estate cuppings, unplugged indie nights in Koregaon Park, and hands-on brass dabara workshops.
          </p>
        </div>

        <GooeyNav items={CATEGORIES} activeId={cat} onChange={setCat} className="bg-[#070b22]/70 border-indigo-200/15" />
      </div>

      {/* Event Cards Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {visibleEvents.map((evt, idx) => {
          const left = evt.seatsTotal - evt.seatsTaken;
          const pct = Math.round((evt.seatsTaken / evt.seatsTotal) * 100);
          return (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ ...SPRINGS.velvet, delay: idx * 0.06 }}
              className="h-full"
            >
              <SpotlightCard className="flex h-full flex-col overflow-hidden border-indigo-200/15 bg-[#070b22]/68 backdrop-blur-md">
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={evt.image}
                    alt={evt.title}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070b22] via-[#070b22]/25 to-transparent" />
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-[#f5d08a]/40 bg-[#050816]/80 px-3 py-1 text-[11px] font-medium text-[#f5d08a] backdrop-blur-md">
                    {evt.category}
                  </span>
                  <span className="absolute right-3.5 top-3.5 rounded-full border border-white/15 bg-[#050816]/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md tabular-nums">
                    {evt.price === 0 ? "Free Entry" : `₹${evt.price}`}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-indigo-100/80">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#f5d08a]" /> {evt.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-sky-300" /> {evt.timeLabel}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-2xl sm:text-[1.7rem] leading-tight text-white">
                    {evt.title}
                  </h2>
                  <p className="mt-2 text-sm text-indigo-100/72 leading-relaxed">{evt.description}</p>

                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-indigo-100/75 tabular-nums">
                        <Users className="h-3.5 w-3.5 text-violet-300" /> {evt.seatsTaken} of {evt.seatsTotal} booked
                      </span>
                      <span className="font-semibold text-emerald-300">{left} seats left</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-[#f5d08a] via-[#c4b5fd] to-[#38bdf8]"
                      />
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <ClickSpark className="w-full" sparkColor="#f5d08a">
                      <button
                        type="button"
                        disabled={left <= 0}
                        onClick={() => rsvpEvent(evt.id)}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5d08a] via-[#d4a44d] to-[#c4b5fd] py-3 text-sm font-semibold text-[#050816] shadow-[0_8px_24px_rgba(245,208,138,0.28)] hover:brightness-105 disabled:opacity-40 transition-all"
                      >
                        <Ticket className="h-4 w-4" />
                        {left <= 0 ? "Sold Out" : evt.price === 0 ? "Reserve Free Seat" : `Book Seat · ₹${evt.price}`}
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Pune Private Catering Section */}
      <SpotlightCard className="p-6 sm:p-10 border-[#f5d08a]/25 bg-[#070b22]/72 backdrop-blur-md">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#f5d08a]">
              <MapPin className="h-3.5 w-3.5" /> Catering Across Pune
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-normal leading-tight text-white">
              Bring <em className="italic text-gradient-gold">Quantzz</em> to Your Office or Wedding.
            </h2>
            <p className="text-sm text-indigo-100/75 leading-relaxed">
              Serving Koregaon Park, Baner, Hinjewadi, Kothrud &amp; Viman Nagar with live mobile coffee carts and fresh pure veg / Jain bakery boxes.
            </p>
            <div className="space-y-2.5 pt-2">
              {CATERING_PACKAGES.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setPkg(p.name)}
                  className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                    pkg === p.name
                      ? "border-[#f5d08a]/70 bg-[#f5d08a]/12"
                      : "border-indigo-200/15 bg-white/[0.03] hover:border-indigo-200/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{p.name}</span>
                    <span className="text-xs font-bold text-[#f5d08a] tabular-nums">{p.price}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-indigo-100/65">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCatering} className="lg:col-span-7 grid gap-4 sm:grid-cols-2 rounded-2xl border border-indigo-200/12 bg-[#050816]/55 p-5 sm:p-6">
            <div className="sm:col-span-2">
              <h3 className="font-display text-2xl text-white">Request a Quick Quote</h3>
              <p className="text-xs text-indigo-100/65 mt-0.5">Our Pune events manager replies within 2 hours.</p>
            </div>
            <input required value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Your Name" className="rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-[#f5d08a] focus:outline-none" />
            <input required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company / Venue in Pune" className="rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-[#f5d08a] focus:outline-none" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-[#f5d08a] focus:outline-none" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white focus:border-[#f5d08a] focus:outline-none" />
            <select value={pkg} onChange={(e) => setPkg(e.target.value)} className="rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white focus:border-[#f5d08a] focus:outline-none">
              {CATERING_PACKAGES.map((p) => (
                <option key={p.name} value={p.name} className="bg-[#0b1130]">{p.name}</option>
              ))}
            </select>
            <input type="number" min={15} value={guests} onChange={(e) => setGuests(Number(e.target.value))} placeholder="Guest Count" className="rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white focus:border-[#f5d08a] focus:outline-none" />
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary preferences (Pure Veg / Jain / Oat Milk), venue area..." className="sm:col-span-2 rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/45 focus:border-[#f5d08a] focus:outline-none" />
            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {sent ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Inquiry sent! View it inside Admin → Events &amp; Promos.
                </span>
              ) : (
                <span className="text-xs text-indigo-100/65">Serving all of Pune &amp; PCMC</span>
              )}
              <ClickSpark>
                <button type="submit" className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5d08a] to-[#c4b5fd] px-6 py-3 text-sm font-semibold text-[#050816] hover:brightness-105">
                  <Send className="h-4 w-4" /> Send Inquiry
                </button>
              </ClickSpark>
            </div>
          </form>
        </div>
      </SpotlightCard>
    </div>
  );
}