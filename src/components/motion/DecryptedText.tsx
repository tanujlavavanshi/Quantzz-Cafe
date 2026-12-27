"use client";
import React, { useCallback, useEffect, useState } from "react";

const CHARS = "0123456789ABCDEF°#→:•";

export function DecryptedText({
  text,
  className = "",
  speed = 28,
}: {
  text: string;
  className?: string;
  speed?: number;
}) {
  const [display, setDisplay] = useState(text);

  const scramble = useCallback(() => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (idx < iteration) return text[idx];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("")
      );
      iteration += 0.65;
      if (iteration >= text.length) {
        clearInterval(interval);
        setDisplay(text);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [speed, text]);

  useEffect(() => {
    const clean = scramble();
    return clean;
  }, [scramble]);

  return (
    <span className={`font-mono tabular-nums cursor-default ${className}`} onMouseEnter={scramble}>
      {display}
    </span>
  );
}
