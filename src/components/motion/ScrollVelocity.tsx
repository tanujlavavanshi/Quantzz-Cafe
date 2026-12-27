"use client";
import React, { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

export function ScrollVelocity({
  texts,
  velocity = 40,
  className = "",
}: {
  texts: string[];
  velocity?: number;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden select-none ${className}`}>
      {texts.map((text, idx) => (
        <ParallaxRow key={idx} text={text} baseVelocity={idx % 2 === 0 ? -velocity : velocity} />
      ))}
    </div>
  );
}

function ParallaxRow({ text, baseVelocity }: { text: string; baseVelocity: number }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 3], { clamp: false });
  const directionFactor = useRef(1);

  const x = useTransform(baseX, (v) => `${(((v % 50) + 50) % 50) - 50}%`);

  useAnimationFrame((_, delta) => {
    let moveBy = directionFactor.current * (baseVelocity * 0.1) * (delta / 1000);
    if (velocityFactor.get() < 0) directionFactor.current = -1;
    else if (velocityFactor.get() > 0) directionFactor.current = 1;
    moveBy += directionFactor.current * moveBy * Math.abs(velocityFactor.get());
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className="flex whitespace-nowrap overflow-hidden py-1.5">
      <motion.div className="flex shrink-0 items-center gap-8 will-change-transform" style={{ x }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="font-display text-2xl sm:text-4xl font-semibold tracking-tight uppercase text-crema/20 flex items-center gap-8">
            {text}
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber/70" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
