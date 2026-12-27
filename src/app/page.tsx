"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Camera, Gift, Ticket, Trash2 } from "lucide-react";
import FlexCarousel from "@/components/reactbits/FlexCarousel";
import FlowingMenu from "@/components/reactbits/FlowingMenu";
import ReflectiveCard from "@/components/reactbits/ReflectiveCard";
import {
  ClickSpark,
  CountUp,
  Magnet,
  Particles,
  ScrollVelocity,
  SplitText,
  SpotlightCard,
  StarBorder,
} from "@/components/motion";
import { HeroSection } from "@/components/storefront/HeroSection";
import { ItemCustomizerModal } from "@/components/storefront/ItemCustomizerModal";
import { CATEGORY_META } from "@/data/seed";
import type { MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useQuantzz } from "@/store/useQuantzzStore";

export default function HomePage() {
  const { menu, events, promos, userStamps, memberName, memberPhoto, setMemberProfile, addStamp, redeemStampReward, rsvpEvent, pushToast } = useQuantzz();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const showcaseItems = menu.filter((m) => m.featured || m.category === "kaapi" || m.category === "bakery").slice(0, 10);

  const carouselData = showcaseItems.map((m) => ({
    src: m.image,
    alt: m.name,
    title: m.name,
    subtitle: `${formatCurrency(m.price)}${m.isJain ? " · Jain" : ""}${m.isVeg ? " · Pure Veg" : ""}`,
  }));

  const flowingData = CATEGORY_META.map((cat) => {
    const items = menu.filter((m) => m.category === cat.id);
    return {
      link: `/menu?cat=${cat.id}`,
      text: cat.short,
      marquee: `${cat.label} · ${items.length} Items`,
      meta: `${items.length} items`,
      image: items[0]?.image || "",
    };
  });

  const latestPromo = promos.find((p) => ["MASTER25", "LATTE15", "HEART10"].includes(p.code)) || promos[0];

  return (
    <div className="overflow-hidden">
      <HeroSection />

      {/* Mobile-friendly Kinetic Ticker */}
      <section className="border-b border-[rgba(232,222,203,0.12)] bg-[#070b22]/50 backdrop-blur-md py-4">
        <ScrollVelocity
          texts={[
            "CHIKMAGALUR FILTER KAAPI • KULHAD CHAI • PURE VEG & JAIN •",
            "DRAW A HEART TO WIN 25% OFF • UPI & 5% GST • INDIRANAGAR •",
          ]}
          velocity={24}
        />
      </section>

      {/* Menu Showcase using React Bits <FlexCarousel /> */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-14 pb-8">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[#c4b5fd]">Menu Showcase · Swipe or Drag</div>
            <h2 className="mt-1 font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#faf7f0]">
              <SplitText text="Signature Pours & Plates." />
            </h2>
          </div>
          <Link href="/menu" className="font-mono text-xs text-[#c4b5fd] hover:underline">
            View Full Menu ({menu.length}) →
          </Link>
        </div>

        <div className="relative h-[420px] sm:h-[520px] w-full rounded-3xl border border-[rgba(232,222,203,0.12)] bg-[#070b22]/45 backdrop-blur-md overflow-hidden">
          <FlexCarousel
            items={carouselData}
            preset="liquid"
            intro="rise"
            cardHeight={0.56}
            gap={14}
            radius={20}
            fit="portrait"
            squeeze={0.2}
            focusOnClick
            captions
            captureWheel={false}
            onSelect={(idx: number) => {
              const target = showcaseItems[idx];
              if (target) setSelectedItem(target);
            }}
          />
        </div>
        <p className="mt-3 text-center font-sans text-xs text-indigo-100/80">
          Swipe sideways on phone or drag to explore · Tap the centered card to customize &amp; add
        </p>
      </section>

      {/* Brief Menu using React Bits <FlowingMenu /> */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="mb-6">
          <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[#c4b5fd]">Brief Menu</div>
          <h2 className="mt-1 font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#faf7f0]">
            Browse by <em className="italic text-gradient-gold">Station</em>
          </h2>
        </div>

        <div className="h-[460px] sm:h-[540px] w-full overflow-hidden rounded-3xl border border-[rgba(232,222,203,0.14)]">
          <FlowingMenu
            items={flowingData}
            speed={70}
            stretch={0.75}
            magnet={0.35}
            followCursor={0.55}
            align="left"
            showIndex
            showArrow
            imageShape="pill"
            textColor="#faf7f0"
            bgColor="rgba(8, 12, 32, 0.54)"
            marqueeBgColor="linear-gradient(90deg, #f5d08a 0%, #c4b5fd 55%, #38bdf8 100%)"
            marqueeTextColor="#070a1f"
            borderColor="rgba(232, 222, 203, 0.14)"
          />
        </div>
      </section>

      {/* Member ID using React Bits <ReflectiveCard /> */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <SpotlightCard className="p-6 sm:p-12 border-[rgba(232,222,203,0.14)] bg-[#070b22]/55 backdrop-blur-md">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider text-[#c4b5fd]">
                <Gift className="h-4 w-4" /> Digital Member Pass
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#faf7f0]">
                Your <em className="italic text-gradient-gold">Quantzz</em> Rewards ID.
              </h2>
              <p className="text-sm sm:text-base text-[#c8beae] leading-relaxed">
                Every mobile UPI order adds a stamp automatically. Collect 10 stamps for a free signature drink — plus show your live unlocked game offer code right on your card.
              </p>

              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="rounded-xl border border-[#e8decb]/14 bg-[#050816]/70 p-3.5">
                  <div className="text-[#c8beae] text-[10px] uppercase">Stamps Collected</div>
                  <div className="mt-1 text-xl font-bold text-[#c4b5fd] tabular-nums">{userStamps} / 10</div>
                </div>
                <div className="rounded-xl border border-matcha/25 bg-matcha/10 p-3.5">
                  <div className="text-matcha/80 text-[10px] uppercase">Best Active Offer</div>
                  <div className="mt-1 text-xl font-bold text-matcha">{latestPromo?.code || "KAAPI15"}</div>
                </div>
              </div>

                            {/* Member Name & Photo Upload */}
              <div className="rounded-2xl border border-indigo-200/15 bg-[#050816]/55 p-4 space-y-3">
                <div className="text-xs font-medium text-indigo-100/80">Personalize your Member Pass</div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    value={memberName}
                    onChange={(e) => setMemberProfile({ memberName: e.target.value })}
                    placeholder="Your Name on Pass"
                    className="flex-1 rounded-xl border border-indigo-200/20 bg-[#0b1130]/70 px-3.5 py-2 text-sm text-white placeholder:text-indigo-200/45 focus:border-[#f5d08a] focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#f5d08a]/40 bg-[#f5d08a]/15 px-4 py-2 text-xs font-semibold text-[#f5d08a] hover:bg-[#f5d08a] hover:text-[#050816] transition-colors whitespace-nowrap">
                    <Camera className="h-3.5 w-3.5" /> {memberPhoto ? "Change Photo" : "Add Photo"}
                    <input
                      id="member-photo-input"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            setMemberProfile({ memberPhoto: reader.result });
                            pushToast({ title: "Photo added to your pass!", subtitle: "Saved on this device", tone: "matcha" });
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {memberPhoto && (
                    <button
                      type="button"
                      onClick={() => setMemberProfile({ memberPhoto: null })}
                      className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-rose-300 hover:bg-rose-500/20"
                      title="Remove photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <ClickSpark sparkColor="#c4b5fd" sparkCount={12}>
                  <button
                    type="button"
                    onClick={() => {
                      if (userStamps >= 10) redeemStampReward();
                      else {
                        addStamp(1);
                        pushToast({ title: "Stamp added!", subtitle: `${userStamps + 1}/10 on your Member Pass`, tone: "amber" });
                      }
                    }}
                    className="cursor-pointer rounded-xl bg-gradient-to-r from-[#c4b5fd] to-[#818cf8] px-5 py-3 text-xs sm:text-sm font-semibold text-[#050816]"
                  >
                    {userStamps >= 10 ? "Redeem Free Drink 🎉" : "Add Demo Stamp (+1)"}
                  </button>
                </ClickSpark>
                <Link href="/order" className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/20 bg-[#050816]/70 px-5 py-3 text-xs sm:text-sm font-medium text-white hover:border-[#f5d08a]">
                  Apply at Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <ReflectiveCard
                name={memberName || "Quantzz Insider"}
                role={`Estate Circle · ${userStamps}/10 Stamps · Offer: ${latestPromo?.code || "KAAPI15"}`}
                badge="Verified"
                status="Active"
                statusColor="#4ecb8d"
                idLabel="Quantzz Member ID"
                idValue="QZ-PNQ-2026-0429"
                photo={memberPhoto}
                onPhotoClick={() => document.getElementById("member-photo-input")?.click()}
                theme="dark"
                tint="#a5b4fc"
                metalness={1}
                roughness={0.28}
                shine={1.2}
                glare={0.65}
                width={310}
                height={420}
                radius={24}
              />
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* Roastery Highlight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <StarBorder innerClassName="overflow-hidden relative p-7 sm:p-11 bg-[#0b1130]">
          <Particles count={28} color="rgba(232,210,166,0.45)" />
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[#c4b5fd]">Pune · Indian Single-Estate Roastery</div>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#faf7f0]">
                Roasted at <em className="italic text-gradient-gold">5 AM</em>. Delivered Warm.
              </h2>
              <p className="mt-3 max-w-lg text-sm text-[#c8beae]">
                Direct from Chikmagalur &amp; Araku Valley estates. Subscribe for 15% off with your preferred South Indian Filter, Espresso, or V60 grind.
              </p>
              <div className="mt-5">
                <Magnet>
                  <Link href="/roastery" className="inline-flex items-center gap-2 rounded-xl bg-[#c4b5fd] px-6 py-3 text-sm font-semibold text-[#050816]">
                    Shop Estate Beans <ArrowRight className="h-4 w-4" />
                  </Link>
                </Magnet>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              {[
                { label: "Indian Partner Estates", to: 14, suffix: "+" },
                { label: "Cupping Score Avg", to: 88.6, decimals: 1, suffix: "" },
                { label: "Kg Roasted Weekly", to: 420, suffix: "kg" },
                { label: "Kaapi Subscribers", to: 318, suffix: "" },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl border border-[#e8decb]/12 bg-[#050816]/70 p-4">
                  <div className="font-display text-3xl font-normal text-[#faf7f0]">
                    <CountUp to={kpi.to} decimals={kpi.decimals ?? 0} suffix={kpi.suffix} />
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#c8beae]">{kpi.label}</div>
                </div>
              ))}
            </div>
          </div>
        </StarBorder>
      </section>

      {/* Upcoming Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[#c4b5fd]">Community &amp; Workshops</div>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-normal text-[#faf7f0]">Upcoming Sessions</h2>
          </div>
          <Link href="/events" className="font-mono text-xs text-[#c4b5fd] hover:underline">All events &amp; catering →</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {events.map((evt) => {
            const left = evt.seatsTotal - evt.seatsTaken;
            return (
              <SpotlightCard key={evt.id} className="flex flex-col overflow-hidden bg-[#070b22]/60 backdrop-blur-md border-[rgba(232,222,203,0.12)]">
                <div className="relative h-40 overflow-hidden">
                  <img src={evt.image} alt={evt.title} className="h-full w-full object-cover opacity-85" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1130] via-black/25 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-[#c4b5fd]/35 bg-[#050816]/80 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#c4b5fd]">
                    {evt.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-1.5 font-sans text-xs text-indigo-100/80">
                    <Calendar className="h-3 w-3 text-[#c4b5fd]" /> {evt.dateLabel} · {evt.timeLabel}
                  </div>
                  <h3 className="mt-2 font-display text-xl text-[#faf7f0]">{evt.title}</h3>
                  <p className="mt-1 text-xs text-[#c8beae] line-clamp-2">{evt.description}</p>
                  <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-matcha inline-flex items-center gap-1">
                      <Ticket className="h-3.5 w-3.5" /> {left} left
                    </span>
                    <button
                      type="button"
                      disabled={left <= 0}
                      onClick={() => rsvpEvent(evt.id)}
                      className="cursor-pointer rounded-lg border border-[#818cf8]/40 bg-[#818cf8]/15 px-3.5 py-1.5 text-xs font-medium text-[#c4b5fd] hover:bg-[#c4b5fd] hover:text-[#050816] disabled:opacity-40 transition-colors"
                    >
                      {evt.price === 0 ? "Free RSVP" : `RSVP · ₹${evt.price}`}
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      <ItemCustomizerModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}