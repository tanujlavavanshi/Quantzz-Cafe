'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import './FlowingMenu.css';

export default function FlowingMenu({
  items = [],
  textColor = '#f8f7ff',
  bgColor = 'rgba(8, 12, 32, 0.56)',
  marqueeBgColor = 'linear-gradient(90deg, #f5d08a 0%, #c4b5fd 55%, #38bdf8 100%)',
  marqueeTextColor = '#050816',
  showIndex = true,
  showArrow = true,
  onItemClick,
  ariaLabel = 'Browse by station',
  className = '',
  style,
}) {
  const [hovered, setHovered] = useState(null);

  return (
    <nav
      className={`fm-root ${className}`.trim()}
      style={{ backgroundColor: bgColor, color: textColor, ...style }}
      aria-label={ariaLabel}
      onMouseLeave={() => setHovered(null)}
    >
      <ul className="fm-list">
        {items.map((item, idx) => {
          const isActive = hovered === idx;
          const isDim = hovered !== null && !isActive;

          const inner = (
            <>
              <span className="font-mono text-xs tabular-nums text-[#f5d08a]/80">
                {showIndex ? String(idx + 1).padStart(2, '0') : null}
              </span>
              <span className="font-display text-3xl sm:text-5xl tracking-tight text-white">
                {item.text}
              </span>
              <span className="inline-flex items-center gap-3 font-mono text-xs text-indigo-200/75">
                {item.meta && <span className="hidden sm:inline">{item.meta}</span>}
                {showArrow && (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f5d08a]/30 bg-white/[0.04] text-[#f5d08a]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                )}
              </span>
            </>
          );

          return (
            <li
              key={`${item.text}-${idx}`}
              className="fm-item"
              data-dim={isDim ? 'true' : 'false'}
              onMouseEnter={() => setHovered(idx)}
              onFocus={() => setHovered(idx)}
              onTouchStart={() => setHovered(idx)}
            >
              {item.link ? (
                <Link
                  href={item.link}
                  className="fm-link"
                  onClick={(e) => onItemClick?.(item, idx, e)}
                >
                  {inner}
                </Link>
              ) : (
                <button
                  type="button"
                  className="fm-link"
                  onClick={(e) => onItemClick?.(item, idx, e)}
                >
                  {inner}
                </button>
              )}

              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ scaleY: 0, opacity: 0.7 }}
                    animate={{ scaleY: 1, opacity: 1 }}
                    exit={{ scaleY: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.7 }}
                    className="fm-band"
                    style={{ background: marqueeBgColor, color: marqueeTextColor }}
                    aria-hidden="true"
                  >
                    <div className="fm-track">
                      {Array.from({ length: 8 }).map((_, copy) => (
                        <div className="fm-part" key={copy}>
                          <span className="fm-part-text font-display">
                            {item.marquee ?? item.text}
                          </span>
                          {item.image && (
                            <span
                              className="fm-img"
                              style={{ backgroundImage: `url(${item.image})` }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}