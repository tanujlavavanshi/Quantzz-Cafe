"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { createScope, createTimeline, stagger } from "animejs";
import { ArrowRight, CalendarCheck, ShieldCheck, Smartphone } from "lucide-react";
import { Magnet, RotatingText, ShinyText } from "@/components/motion";
import { LatteArtGameCup } from "@/components/storefront/LatteArtGameCup";
import { useQuantzz } from "@/store/useQuantzzStore";

export function HeroSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { settings } = useQuantzz();

  useEffect(() => {
    const el = rootRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = createScope({ root: el }).add(() => {
      createTimeline({ defaults: { ease: "outExpo", duration: 760 } }).add(".hx-fade", {
        opacity: [0, 1],
        translateY: [20, 0],
        delay: stagger(80),
      });
    });
    return () => scope.revert();
  }, []);

  return (
    <section ref={rootRef} className="relative overflow-hidden border-b border-[rgba(254,215,170,0.14)]">
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
          <div className="hx-fade inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 rounded-full border border-[#c4b5fd]/30 bg-[#070b22]/65 px-3.5 py-1.5 backdrop-blur-md">
            <span className={`h-2 w-2 rounded-full ${settings.isOpen ? "bg-matcha shadow-[0_0_8px_#4ade80]" : "bg-ember"}`} />
            <ShinyText className="font-sans text-xs font-medium tracking-wide">
              {settings.isOpen ? `Koregaon Park, Pune · ~${settings.waitMinutes}m prep` : "Closed"}
            </ShinyText>
            <span className="text-[#c4b5fd]/30">|</span>
            <span className="font-sans text-xs font-semibold text-[#f5d08a]">Pure Veg &amp; Jain</span>
          </div>

          <h1 className="hx-fade font-display text-[clamp(3.2rem,8.4vw,6.2rem)] font-normal leading-[0.94] tracking-[-0.02em] text-[#fdf7ee]">
            Artisanal <em className="italic text-gradient-gold">Indian</em>
            <br />
            Coffee &amp; Chai.
          </h1>

          <div className="hx-fade flex flex-wrap items-center justify-center lg:justify-start gap-2 text-base sm:text-xl text-[#e0e7ff] font-light">
            <span>Fresh</span>
            <RotatingText
              texts={["Filter Kaapi", "Kulhad Chai", "Jain Plates", "Araku V60"]}
              className="rounded-lg border border-[#818cf8]/40 bg-[#070b22]/60 px-3 py-0.5 font-display italic text-xl sm:text-2xl text-[#c4b5fd]"
            />
            <span>poured to order.</span>
          </div>

          <p className="hx-fade mx-auto lg:mx-0 max-w-lg text-sm sm:text-base text-[#c7d2fe] leading-relaxed">
            Draw a heart on our live espresso cup to unlock up to <strong className="text-[#f5d08a]">25% off</strong>, then order direct with <strong className="text-white">UPI</strong>, <strong className="text-white">5% GST bill</strong> &amp; WhatsApp updates.
          </p>

          <div className="hx-fade flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
            <Magnet>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#c4b5fd] via-[#818cf8] to-[#38bdf8] px-6 py-3.5 text-sm font-semibold text-[#050816] shadow-[0_12px_32px_rgba(129,140,248,0.4)] hover:brightness-105 transition-all"
              >
                Order Menu <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnet>
            <Link
              href="/reserve"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#c4b5fd]/30 bg-[#070b22]/60 px-5 py-3.5 text-sm font-medium text-[#fdf7ee] backdrop-blur-md hover:border-[#c4b5fd]/70 transition-colors"
            >
              <CalendarCheck className="h-4 w-4 text-[#c4b5fd]" /> Book Table
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-matcha/35 bg-matcha/15 px-4 py-3.5 text-sm font-medium text-matcha backdrop-blur-md hover:bg-matcha/25 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" /> Admin
            </Link>
          </div>

          <div className="hx-fade flex items-center justify-center lg:justify-start gap-4 pt-1 font-sans text-xs text-indigo-100/90">
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-3.5 w-3.5 text-[#c4b5fd]" /> GPay · PhonePe · Paytm
            </span>
          </div>
        </div>

        <div className="hx-fade lg:col-span-6">
          <LatteArtGameCup />
        </div>
      </div>
    </section>
  );
}