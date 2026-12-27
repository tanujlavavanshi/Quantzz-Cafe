"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Droplets, Gift, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { ClickSpark } from "@/components/motion";
import { SPRINGS } from "@/lib/springs";
import { useQuantzz } from "@/store/useQuantzzStore";

const SIZE = 320; // crisp logical fluid canvas (scales smoothly with DPR / CSS)
const CX = SIZE / 2;
const CY = SIZE / 2;
const LIQUID_R = 148;

// Fluid velocity grid (fast & silky on both phone and laptop)
const GRID = 40;
const CELL = SIZE / GRID;

type PatternId = "heart" | "tulip" | "rosetta";
type ToolMode = "pour" | "pull";

function getPatternPoints(pattern: PatternId, samples = 84): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  if (pattern === "heart") {
    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push({ x: CX + x * 4.9, y: CY + 6 + y * 4.9 });
    }
    return pts;
  }
  if (pattern === "tulip") {
    const layers = [
      { cy: CY - 36, rx: 42, ry: 26 },
      { cy: CY + 6, rx: 54, ry: 30 },
      { cy: CY + 48, rx: 38, ry: 22 },
    ];
    for (const l of layers) {
      for (let i = 0; i < 20; i++) {
        const a = Math.PI * 0.14 + (i / 19) * Math.PI * 0.72;
        pts.push({ x: CX + Math.cos(a) * l.rx, y: l.cy + Math.sin(a) * l.ry - 14 });
      }
    }
    for (let i = 0; i < 16; i++) pts.push({ x: CX, y: CY - 58 + (i / 15) * 120 });
    return pts;
  }
  // Rosetta S-curve leaves
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const y = CY + 68 - t * 136;
    const width = Math.sin(t * Math.PI) * 52;
    const wave = Math.sin(t * Math.PI * 10) * width;
    pts.push({ x: CX + wave, y });
  }
  return pts;
}

function seededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function getOfferForScore(score: number): { code: string; discount: number; label: string } | null {
  if (score >= 78) return { code: "MASTER25", discount: 25, label: "25% OFF — Master Barista!" };
  if (score >= 56) return { code: "LATTE15", discount: 15, label: "15% OFF — Silky Pour!" };
  if (score >= 34) return { code: "HEART10", discount: 10, label: "10% OFF — Lovely Art!" };
  return null;
}

export function LatteArtGameCup({
  onUnlock,
}: {
  onUnlock?: (offer: { code: string; discount: number; score: number }) => void;
}) {
  const { addPromo, promos, pushToast } = useQuantzz();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Offscreen simulation buffer (real coffee + milk pixels we advect!)
  const simCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tmpCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgA = useRef<ImageData | null>(null);
  const imgB = useRef<ImageData | null>(null);

  // Velocity field for viscous coffee fluid drag
  const vxRef = useRef<Float32Array>(new Float32Array(GRID * GRID));
  const vyRef = useRef<Float32Array>(new Float32Array(GRID * GRID));
  const activeEnergyRef = useRef(0);

  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const smoothVelRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const strokesRef = useRef<{ x: number; y: number }[]>([]);
  const templateRef = useRef(getPatternPoints("heart"));

  const [pattern, setPattern] = useState<PatternId>("heart");
  const [tool, setTool] = useState<ToolMode>("pour");
  const toolRef = useRef<ToolMode>("pour");
  toolRef.current = tool;

  const [score, setScore] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [claimed, setClaimed] = useState<string | null>(null);

  // Paint rich, realistic espresso crema with hazelnut tiger-striping & micro-bubbles
  const paintCrema = useCallback((ctx: CanvasRenderingContext2D, seedVal: number) => {
    const rand = seededRand(seedVal);
    ctx.clearRect(0, 0, SIZE, SIZE);

    // 1. Deep hazelnut -> roasted espresso radial base
    const base = ctx.createRadialGradient(CX - 22, CY - 26, 8, CX, CY, LIQUID_R);
    base.addColorStop(0, "#be7e3f");
    base.addColorStop(0.28, "#935324");
    base.addColorStop(0.58, "#633214");
    base.addColorStop(0.84, "#3b1b09");
    base.addColorStop(1, "#220e04");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // 2. Organic marbled crema swirls & tiger-striping mottling
    for (let i = 0; i < 65; i++) {
      const a = rand() * Math.PI * 2;
      const dist = rand() * LIQUID_R * 0.92;
      const x = CX + Math.cos(a) * dist;
      const y = CY + Math.sin(a) * dist;
      const r = 10 + rand() * 34;
      const warm = rand() > 0.44;
      const c = ctx.createRadialGradient(x, y, 1, x, y, r);
      if (warm) {
        c.addColorStop(0, `rgba(218, 155, 86, ${(0.07 + rand() * 0.09).toFixed(3)})`);
        c.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        c.addColorStop(0, `rgba(38, 15, 5, ${(0.1 + rand() * 0.14).toFixed(3)})`);
        c.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Delicate roasted espresso grain speckles (makes it look photographic!)
    for (let i = 0; i < 480; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * (LIQUID_R - 2);
      const px = CX + Math.cos(a) * dist;
      const py = CY + Math.sin(a) * dist;
      const dark = rand() > 0.35;
      ctx.fillStyle = dark
        ? `rgba(42, 16, 6, ${(0.12 + rand() * 0.16).toFixed(2)})`
        : `rgba(244, 212, 166, ${(0.12 + rand() * 0.18).toFixed(2)})`;
      ctx.fillRect(px, py, 1 + rand() * 1.1, 1 + rand() * 1.1);
    }

    // 4. Natural meniscus darkening + microfoam rim ring
    const rim = ctx.createRadialGradient(CX, CY, LIQUID_R - 24, CX, CY, LIQUID_R);
    rim.addColorStop(0, "rgba(22, 8, 3, 0)");
    rim.addColorStop(0.65, "rgba(22, 8, 3, 0.3)");
    rim.addColorStop(1, "rgba(255, 224, 178, 0.36)");
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // 5. Fine glossy micro-bubbles clustered along the porcelain edge
    for (let i = 0; i < 140; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 0.25) * (LIQUID_R - 3);
      const bx = CX + Math.cos(a) * dist;
      const by = CY + Math.sin(a) * dist;
      const br = 0.6 + rand() * 1.6;
      ctx.fillStyle = `rgba(250, 226, 188, ${(0.18 + rand() * 0.28).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  // Stamp viscous velocity impulse into grid so real coffee pushes & curls
  const addVelocityImpulse = (x: number, y: number, dx: number, dy: number, radius: number, strength: number) => {
    const vx = vxRef.current;
    const vy = vyRef.current;
    const rCells = Math.ceil(radius / CELL);
    const gx0 = Math.floor(x / CELL);
    const gy0 = Math.floor(y / CELL);

    for (let gy = Math.max(1, gy0 - rCells); gy <= Math.min(GRID - 2, gy0 + rCells); gy++) {
      for (let gx = Math.max(1, gx0 - rCells); gx <= Math.min(GRID - 2, gx0 + rCells); gx++) {
        const cx = (gx + 0.5) * CELL;
        const cy = (gy + 0.5) * CELL;
        const d = Math.hypot(cx - x, cy - y);
        if (d < radius) {
          const falloff = Math.pow(1 - d / radius, 1.8);
          const idx = gy * GRID + gx;
          // Forward push along pitcher drag
          vx[idx] += dx * falloff * strength;
          vy[idx] += dy * falloff * strength;

          // Subtle side vortex curl (creates the real barista heart/rosetta wrapping!)
          const nx = (cx - x) / (d + 0.001);
          const ny = (cy - y) / (d + 0.001);
          const cross = nx * dy - ny * dx;
          vx[idx] += -ny * cross * falloff * 0.028;
          vy[idx] += nx * cross * falloff * 0.028;

          // Clamp max velocity for silky control
          const spd = Math.hypot(vx[idx], vy[idx]);
          if (spd > 10) {
            vx[idx] = (vx[idx] / spd) * 10;
            vy[idx] = (vy[idx] / spd) * 10;
          }
        }
      }
    }
    activeEnergyRef.current = 1.0;
  };

  // Pour silky steamed microfoam onto the simulation buffer
  const depositMilk = (x: number, y: number, vx: number, vy: number, isPull: boolean) => {
    const sCtx = simCanvasRef.current?.getContext("2d");
    if (!sCtx) return;

    sCtx.save();
    sCtx.beginPath();
    sCtx.arc(CX, CY, LIQUID_R - 1, 0, Math.PI * 2);
    sCtx.clip();

    if (isPull) {
      // Pull/Cut tool: drags a razor-thin warm espresso crema streak through the foam
      const grad = sCtx.createRadialGradient(x, y, 0.5, x, y, 7);
      grad.addColorStop(0, "rgba(86, 42, 16, 0.65)");
      grad.addColorStop(0.6, "rgba(132, 72, 30, 0.25)");
      grad.addColorStop(1, "rgba(132, 72, 30, 0)");
      sCtx.fillStyle = grad;
      sCtx.beginPath();
      sCtx.arc(x, y, 7, 0, Math.PI * 2);
      sCtx.fill();
    } else {
      // Real steamed microfoam pour: velvety outer cream ring + dense ivory center
      const speed = Math.hypot(vx, vy);
      const radius = Math.max(9, Math.min(18, 16.5 - speed * 0.32));

      const outer = sCtx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.45);
      outer.addColorStop(0, "rgba(255, 250, 240, 0.58)");
      outer.addColorStop(0.55, "rgba(240, 222, 194, 0.38)");
      outer.addColorStop(0.85, "rgba(196, 152, 102, 0.14)");
      outer.addColorStop(1, "rgba(196, 152, 102, 0)");
      sCtx.fillStyle = outer;
      sCtx.beginPath();
      sCtx.arc(x, y, radius * 1.45, 0, Math.PI * 2);
      sCtx.fill();

      const core = sCtx.createRadialGradient(x - 1, y - 1, 0.5, x, y, radius * 0.92);
      core.addColorStop(0, "rgba(255, 253, 248, 0.92)");
      core.addColorStop(0.7, "rgba(252, 242, 226, 0.52)");
      core.addColorStop(1, "rgba(252, 242, 226, 0)");
      sCtx.fillStyle = core;
      sCtx.beginPath();
      sCtx.arc(x, y, radius * 0.92, 0, Math.PI * 2);
      sCtx.fill();
    }

    sCtx.restore();
  };

  // Real-time pixel advection step: smoothly pulls crema & milk along the velocity field!
  const advectStep = useCallback(() => {
    const sCtx = simCanvasRef.current?.getContext("2d", { willReadFrequently: true });
    const tCtx = tmpCanvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (!sCtx || !tCtx) return;

    const vx = vxRef.current;
    const vy = vyRef.current;

    const srcImg = sCtx.getImageData(0, 0, SIZE, SIZE);
    if (!imgB.current) imgB.current = tCtx.createImageData(SIZE, SIZE);
    const dst = imgB.current.data;
    const src = srcImg.data;
    dst.set(src);

    // Bilinear-free fast nearest advection inside the cup circle (runs super fast at 60fps!)
    for (let gy = 1; gy < GRID - 1; gy++) {
      for (let gx = 1; gx < GRID - 1; gx++) {
        const idx = gy * GRID + gx;
        const fx = vx[idx];
        const fy = vy[idx];
        if (Math.abs(fx) < 0.08 && Math.abs(fy) < 0.08) continue;

        const xStart = gx * CELL;
        const yStart = gy * CELL;
        for (let py = 0; py < CELL; py++) {
          const y = yStart + py;
          const dy = y - CY;
          for (let px = 0; px < CELL; px++) {
            const x = xStart + px;
            const dx = x - CX;
            if (dx * dx + dy * dy > LIQUID_R * LIQUID_R) continue;

            // Sample slightly backward along velocity vector
            const sx = Math.max(0, Math.min(SIZE - 1, Math.round(x - fx * 0.65)));
            const sy = Math.max(0, Math.min(SIZE - 1, Math.round(y - fy * 0.65)));
            const si = (sy * SIZE + sx) * 4;
            const di = (y * SIZE + x) * 4;

            // Subtle creamy blend so edges stay silky instead of jagged
            dst[di] = (src[di] * 1 + src[si] * 3) >> 2;
            dst[di + 1] = (src[di + 1] * 1 + src[si + 1] * 3) >> 2;
            dst[di + 2] = (src[di + 2] * 1 + src[si + 2] * 3) >> 2;
            dst[di + 3] = 255;
          }
        }
      }
    }

    sCtx.putImageData(imgB.current, 0, 0);

    // Viscous momentum damping (crema settles realistically like real thick espresso!)
    for (let i = 0; i < vx.length; i++) {
      vx[i] *= 0.86;
      vy[i] *= 0.86;
    }
  }, []);

  // Init canvases & animation loop
  useEffect(() => {
    const sim = document.createElement("canvas");
    sim.width = SIZE;
    sim.height = SIZE;
    const tmp = document.createElement("canvas");
    tmp.width = SIZE;
    tmp.height = SIZE;
    simCanvasRef.current = sim;
    tmpCanvasRef.current = tmp;
    imgA.current = null;
    imgB.current = null;
    vxRef.current.fill(0);
    vyRef.current.fill(0);

    const sCtx = sim.getContext("2d", { willReadFrequently: true });
    if (sCtx) paintCrema(sCtx, pattern === "heart" ? 42 : pattern === "tulip" ? 99 : 137);

    templateRef.current = getPatternPoints(pattern);
    strokesRef.current = [];
    setScore(0);
    setHasDrawn(false);
    setClaimed(null);

    let raf = 0;
    let time = 0;

    const frame = () => {
      time += 0.025;
      if (activeEnergyRef.current > 0.015) {
        advectStep();
        activeEnergyRef.current *= 0.91;
      }

      const main = canvasRef.current?.getContext("2d");
      if (main && simCanvasRef.current) {
        main.clearRect(0, 0, SIZE, SIZE);
        main.save();
        main.beginPath();
        main.arc(CX, CY, LIQUID_R, 0, Math.PI * 2);
        main.clip();

        // Draw advected realistic coffee pixels
        main.drawImage(simCanvasRef.current, 0, 0);

        // Subtle translucent guide stencil (fades gracefully once you start pouring)
        const guideAlpha = hasDrawn ? 0.11 : 0.34;
        const guide = templateRef.current;
        main.save();
        main.strokeStyle = `rgba(255, 240, 210, ${guideAlpha})`;
        main.lineWidth = 1.6;
        main.setLineDash([4, 6]);
        if (pattern === "heart") {
          main.beginPath();
          guide.forEach((p, idx) => (idx === 0 ? main.moveTo(p.x, p.y) : main.lineTo(p.x, p.y)));
          main.closePath();
          main.stroke();
        } else if (pattern === "tulip") {
          [
            { cy: CY - 36, rx: 42, ry: 26 },
            { cy: CY + 6, rx: 54, ry: 30 },
            { cy: CY + 48, rx: 38, ry: 22 },
          ].forEach((l) => {
            main.beginPath();
            main.ellipse(CX, l.cy - 14, l.rx, l.ry, 0, Math.PI * 0.14, Math.PI * 0.86);
            main.stroke();
          });
          main.beginPath();
          main.moveTo(CX, CY - 58);
          main.lineTo(CX, CY + 62);
          main.stroke();
        } else {
          main.beginPath();
          guide.forEach((p, idx) => (idx === 0 ? main.moveTo(p.x, p.y) : main.lineTo(p.x, p.y)));
          main.stroke();
        }
        main.restore();

        // Soft glossy studio reflection that gently glides with the coffee surface
        main.globalCompositeOperation = "screen";
        const rx = CX - 48 + Math.sin(time * 0.7) * 5;
        const ry = CY - 54 + Math.cos(time * 0.6) * 4;
        const sheen = main.createRadialGradient(rx, ry, 4, rx + 10, ry + 10, 108);
        sheen.addColorStop(0, "rgba(255, 250, 240, 0.16)");
        sheen.addColorStop(0.5, "rgba(255, 232, 200, 0.04)");
        sheen.addColorStop(1, "rgba(0,0,0,0)");
        main.fillStyle = sheen;
        main.fillRect(0, 0, SIZE, SIZE);
        main.globalCompositeOperation = "source-over";

        main.restore();
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [advectStep, paintCrema, pattern]);

  const computeScore = useCallback(() => {
    const pts = strokesRef.current;
    const guide = templateRef.current;
    if (pts.length < 8) return 0;

    let covered = 0;
    for (const tp of guide) {
      for (let i = 0; i < pts.length; i += 2) {
        if (Math.hypot(tp.x - pts[i].x, tp.y - pts[i].y) < 26) {
          covered++;
          break;
        }
      }
    }
    const coverage = covered / guide.length;

    let onTrack = 0;
    const step = Math.max(1, Math.floor(pts.length / 70));
    let checked = 0;
    for (let i = 0; i < pts.length; i += step) {
      checked++;
      let minD = Infinity;
      for (let j = 0; j < guide.length; j += 2) {
        const d = Math.hypot(pts[i].x - guide[j].x, pts[i].y - guide[j].y);
        if (d < minD) minD = d;
      }
      if (minD < 34) onTrack++;
    }
    const precision = onTrack / Math.max(1, checked);

    return Math.max(6, Math.min(100, Math.round((coverage * 0.65 + precision * 0.35) * 102)));
  }, []);

  const getLocalPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (SIZE / rect.width),
      y: (e.clientY - rect.top) * (SIZE / rect.height),
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    setHasDrawn(true);
    const pt = getLocalPt(e);
    lastPtRef.current = pt;
    smoothVelRef.current = { x: 0, y: 0 };
    strokesRef.current.push(pt);
    depositMilk(pt.x, pt.y, 0, 0, toolRef.current === "pull");
    addVelocityImpulse(pt.x, pt.y, 0, 1.5, toolRef.current === "pull" ? 26 : 38, 0.35);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const pt = getLocalPt(e);
    const dx = pt.x - lastPtRef.current.x;
    const dy = pt.y - lastPtRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1.5) return;

    const isPull = toolRef.current === "pull";
    const steps = Math.max(1, Math.ceil(dist / 2.5));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const ix = lastPtRef.current.x + dx * t;
      const iy = lastPtRef.current.y + dy * t;
      depositMilk(ix, iy, dx, dy, isPull);
    }

    smoothVelRef.current.x = smoothVelRef.current.x * 0.5 + dx * 0.5;
    smoothVelRef.current.y = smoothVelRef.current.y * 0.5 + dy * 0.5;

    // Push surrounding crema & milk like a real pitcher / etch tool!
    addVelocityImpulse(
      pt.x,
      pt.y,
      smoothVelRef.current.x,
      smoothVelRef.current.y,
      isPull ? 28 : 42,
      isPull ? 0.65 : 0.44
    );

    lastPtRef.current = pt;
    strokesRef.current.push(pt);
    setScore(computeScore());
  };

  const onUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
    setScore(computeScore());
  };

  const handleReset = () => {
    const sCtx = simCanvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (sCtx) paintCrema(sCtx, pattern === "heart" ? 42 : pattern === "tulip" ? 99 : 137);
    vxRef.current.fill(0);
    vyRef.current.fill(0);
    strokesRef.current = [];
    setScore(0);
    setHasDrawn(false);
    setClaimed(null);
  };

  const offer = getOfferForScore(score);

  const handleClaim = () => {
    if (!offer) return;
    if (!promos.some((p) => p.code === offer.code)) {
      addPromo({
        code: offer.code,
        type: "percent",
        value: offer.discount,
        minOrder: 150,
        active: true,
        description: `Latte Art Game (${offer.discount}% off)`,
      });
    }
    setClaimed(offer.code);
    onUnlock?.({ code: offer.code, discount: offer.discount, score });
    pushToast({ title: `Unlocked ${offer.code}!`, subtitle: `${offer.discount}% off ready at checkout`, tone: "matcha" });
  };

  return (
    <div className="flex flex-col items-center w-full max-w-[390px] mx-auto">
      {/* Pattern & Tool Switcher */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border border-[#f5d08a]/25 bg-[#070b22]/75 p-1 backdrop-blur-xl">
          {(["heart", "tulip", "rosetta"] as PatternId[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPattern(p)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium capitalize transition-all ${
                pattern === p
                  ? "bg-gradient-to-r from-[#f5d08a] to-[#c4b5fd] font-semibold text-[#050816]"
                  : "text-indigo-200/80 hover:text-[#f5d08a]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-indigo-200/20 bg-[#070b22]/75 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setTool("pour")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
              tool === "pour" ? "bg-white text-[#050816]" : "text-indigo-200/80 hover:text-white"
            }`}
          >
            <Droplets className="h-3 w-3" /> Pour
          </button>
          <button
            type="button"
            onClick={() => setTool("pull")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
              tool === "pull" ? "bg-[#f5d08a] text-[#050816]" : "text-indigo-200/80 hover:text-[#f5d08a]"
            }`}
          >
            <Wand2 className="h-3 w-3" /> Cut / Pull
          </button>
        </div>
      </div>

      {/* Studio-Lit Realistic Porcelain Cup & Saucer */}
      <div className="relative flex h-[320px] w-[320px] sm:h-[364px] sm:w-[364px] items-center justify-center">
        <div
          className="pointer-events-none absolute inset-0 rounded-full blur-2xl opacity-85"
          style={{
            background: "radial-gradient(circle at 48% 54%, rgba(2,4,14,0.96) 54%, transparent 74%)",
          }}
        />

        {/* Saucer */}
        <div
          className="relative flex h-[314px] w-[314px] sm:h-[354px] sm:w-[354px] items-center justify-center rounded-full"
          style={{
            background: "radial-gradient(circle at 30% 24%, #ffffff 0%, #f0eee9 30%, #c1c5d6 66%, #6a708a 100%)",
            boxShadow:
              "0 30px 64px rgba(2,4,16,0.82), inset 0 2px 6px rgba(255,255,255,0.95), inset 0 -6px 14px rgba(18,22,48,0.4)",
          }}
        >
          <div className="pointer-events-none absolute inset-[6px] rounded-full border border-[#d4a44d]/45" />
          <div
            className="absolute h-[262px] w-[262px] sm:h-[296px] sm:w-[296px] rounded-full"
            style={{
              background: "radial-gradient(circle at 60% 62%, #dadce4 0%, #b3b7c8 62%, #767d96 100%)",
              boxShadow: "inset 0 8px 20px rgba(10,14,34,0.4)",
            }}
          />

          {/* Sculpted Ceramic Handle */}
          <div
            className="pointer-events-none absolute right-[8px] sm:right-[10px] top-1/2 -translate-y-1/2 h-[34px] w-[66px] rounded-r-full"
            style={{
              background: "linear-gradient(180deg, #ffffff 0%, #e6e4ea 44%, #a1a6bc 78%, #656b84 100%)",
              boxShadow:
                "5px 10px 18px rgba(5,8,22,0.52), inset 0 2px 4px rgba(255,255,255,0.95), inset 0 -4px 6px rgba(24,28,54,0.34)",
            }}
          />

          {/* Porcelain Cup Rim */}
          <div
            className="relative z-10 h-[242px] w-[242px] sm:h-[274px] sm:w-[274px] rounded-full p-[13px] sm:p-[15px]"
            style={{
              background: "radial-gradient(circle at 28% 22%, #ffffff 0%, #f5f2ec 34%, #cfd2e0 72%, #868ca6 100%)",
              boxShadow:
                "0 20px 36px rgba(4,7,22,0.62), inset 0 2px 6px rgba(255,255,255,0.95), inset 0 -3px 8px rgba(25,30,58,0.35)",
            }}
          >
            <div className="pointer-events-none absolute inset-[8px] rounded-full border border-[#d4a44d]/50" />

            <div
              className="relative h-full w-full overflow-hidden rounded-full bg-[#220e04]"
              style={{
                boxShadow: "inset 0 7px 16px rgba(10,5,2,0.78), inset 0 -2px 6px rgba(255,240,218,0.2)",
              }}
            >
              <canvas
                ref={canvasRef}
                width={SIZE}
                height={SIZE}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                className="h-full w-full touch-none cursor-crosshair block"
                aria-label="Real fluid latte art coffee cup — pour milk and pull through crema"
              />

              {!hasDrawn && (
                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                  <span className="rounded-full bg-black/55 px-3 py-0.5 text-[10px] font-medium tracking-wide text-[#f5d08a] backdrop-blur-sm">
                    Pour milk &amp; pull through crema
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Match Pill */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 rounded-full border border-[#f5d08a]/40 bg-[#070b22]/94 px-4 py-1 text-xs text-indigo-100 shadow-2xl backdrop-blur-xl whitespace-nowrap">
          Pour Match: <span className="font-bold text-[#f5d08a] tabular-nums">{score}%</span>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 w-full space-y-2.5">
        <div className="flex items-center justify-center gap-2">
          {offer ? (
            claimed ? (
              <Link
                href="/order"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-400/15 py-3 text-xs font-bold text-emerald-300 backdrop-blur-md hover:bg-emerald-400 hover:text-[#050816] transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" /> {claimed} Unlocked · Order →
              </Link>
            ) : (
              <ClickSpark className="flex-1" sparkColor="#f5d08a">
                <motion.button
                  type="button"
                  onClick={handleClaim}
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRINGS.bouncy}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5d08a] via-[#d4a44d] to-[#c4b5fd] py-3 text-xs font-bold text-[#050816] shadow-[0_10px_30px_rgba(245,208,138,0.35)]"
                >
                  <Gift className="h-4 w-4" /> Claim {offer.label}
                </motion.button>
              </ClickSpark>
            )
          ) : (
            <div className="flex-1 rounded-xl border border-[#f5d08a]/20 bg-[#070b22]/65 px-3 py-2.5 text-center text-xs text-indigo-100/85 backdrop-blur-md">
              <Sparkles className="inline h-3.5 w-3.5 text-[#f5d08a] mr-1" />
              Switch between <span className="text-white font-medium">Pour</span> &amp; <span className="text-[#f5d08a] font-medium">Cut</span> to unlock{" "}
              <span className="text-[#f5d08a] font-semibold">25% OFF</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-indigo-200/20 bg-[#070b22]/75 px-4 py-2.5 text-xs font-medium text-indigo-200/85 backdrop-blur-md hover:border-[#f5d08a]/50 hover:text-[#f5d08a] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}