"use client";
import React from "react";
import { motion } from "framer-motion";
import { SPRINGS } from "@/lib/springs";

export function SplitText({
  text,
  className = "",
  delay = 0,
  by = "word",
}: {
  text: string;
  className?: string;
  delay?: number;
  by?: "word" | "char";
}) {
  const parts = by === "char" ? text.split("") : text.split(" ");
  return (
    <span className={`inline-flex flex-wrap ${className}`} aria-label={text}>
      {parts.map((part, i) => (
        <span key={i} className="overflow-hidden inline-block">
          <motion.span
            className="inline-block"
            initial={{ y: "105%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ ...SPRINGS.velvet, delay: delay + i * (by === "char" ? 0.025 : 0.055) }}
          >
            {part}
            {by === "word" && i < parts.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
