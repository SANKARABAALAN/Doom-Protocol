"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ScreenTearTransition } from "./ScreenTearTransition";
import { doomAudio } from "@/lib/audio";

interface DoomMandalaIntroProps {
  onComplete: () => void;
  forceReplay?: boolean;
}

interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  len: number;
  width: number;
  alpha: number;
  color: string;
}

interface DustStreamParticle {
  t: number; // 0..1 progress from Point 1 (upper-right) to End Point (lower-left)
  speed: number;
  offsetX: number;
  offsetY: number;
  size: number;
  alpha: number;
  wobble: number;
}

const TOTAL_DURATION_MS = 8000;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

function easeInOutQuart(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

export function DoomMandalaIntro({ onComplete, forceReplay = false }: DoomMandalaIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const rafRef = useRef(0);
  const [ripProgress, setRipProgress] = useState(0);
  const [tearOpen, setTearOpen] = useState(0);
  const [lightning, setLightning] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    try {
      sessionStorage.setItem("valkyrie_intro_seen", "true");
    } catch {
      /* sessionStorage unavailable */
    }
    onComplete();
  }, [onComplete]);

  const handleSkip = () => {
    setFadingOut(true);
    setRipProgress(1);
    setTearOpen(1);
    setLightning(0.3);
    doomAudio.playHoverTick();
    window.setTimeout(finishIntro, 260);
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced && !forceReplay) {
      finishIntro();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      finishIntro();
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Seed luminous green dust stream travelling from Point 1 (upper-right) → End Point (lower-left)
    const dustCount = width < 768 ? 75 : 150;
    const dustStream: DustStreamParticle[] = Array.from({ length: dustCount }, () => ({
      t: Math.random(),
      speed: 0.0028 + Math.random() * 0.0052,
      offsetX: (Math.random() - 0.5) * (width < 768 ? 70 : 120),
      offsetY: (Math.random() - 0.5) * 44,
      size: Math.random() * 2.1 + 0.55,
      alpha: Math.random() * 0.72 + 0.14,
      wobble: Math.random() * Math.PI * 2,
    }));

    // Shatter fragments generated at t = 5.75s
    let shards: Shard[] = [];
    let shattered = false;
    let rumblePlayed = false;
    let chargePlayed = false;
    let tearPlayed = false;

    const startTime = performance.now();

    const drawPartialCircle = (r: number, progress: number, startAngle = -Math.PI / 2) => {
      if (progress <= 0) return;
      ctx.beginPath();
      ctx.arc(0, 0, r, startAngle, startAngle + Math.PI * 2 * clamp01(progress));
      ctx.stroke();
    };

    const drawPolygon = (sides: number, r: number, rotation: number, progress: number) => {
      if (progress <= 0) return;
      const totalEdges = sides;
      const drawn = progress * totalEdges;
      ctx.beginPath();
      for (let i = 0; i < totalEdges; i++) {
        const edgeP = clamp01(drawn - i);
        if (edgeP <= 0) break;
        const a0 = rotation + (i / sides) * Math.PI * 2;
        const a1 = rotation + ((i + 1) / sides) * Math.PI * 2;
        const x0 = Math.cos(a0) * r;
        const y0 = Math.sin(a0) * r;
        const x1 = x0 + (Math.cos(a1) * r - x0) * edgeP;
        const y1 = y0 + (Math.sin(a1) * r - y0) * edgeP;
        if (i === 0) ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
      }
      ctx.stroke();
    };

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const t = elapsed / 1000; // seconds 0..8

      // Sound hooks (only fire if user already toggled audio on)
      if (!rumblePlayed && t >= 0.05) {
        rumblePlayed = true;
        doomAudio.playRumble(3.2);
      }
      if (!chargePlayed && t >= 3.4) {
        chargePlayed = true;
        doomAudio.playChargeSweep(2.1);
      }
      if (!tearPlayed && t >= 5.55) {
        tearPlayed = true;
        doomAudio.playLightningTear();
      }

      // Compute timeline phases
      const pointProgress = easeOutCubic(t / 1.0);
      const mandalaBuild = clamp01((t - 0.85) / 2.65); // 0.85 → 3.5s
      const activation = clamp01((t - 3.5) / 2.0); // 3.5 → 5.5s
      const tearPhase = clamp01((t - 5.5) / 2.5); // 5.5 → 8.0s

      // Update React overlay for vertical top-down physical screen tear
      // 5.50 → 6.35s: jagged rip slices down from a SINGLE point at top-center
      // 6.00 → 7.95s: left & right torn halves peel open exposing the Hero webpage
      const ripVal = easeOutCubic(clamp01((t - 5.5) / 0.85));
      const openVal = easeInOutQuart(clamp01((t - 5.95) / 1.9));
      const strikeIntensity =
        t >= 5.5
          ? Math.min(1, clamp01((t - 5.5) / 0.16)) * (1 - clamp01((t - 7.1) / 0.9))
          : 0;

      setRipProgress(ripVal);
      setTearOpen(openVal);
      setLightning(strikeIntensity);

      // Clear canvas (transparent during tear so Hero gleams behind slabs!)
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width, height) * (width < 640 ? 0.41 : 0.36);

      // Camera shake during activation & lightning impact
      let shakeX = 0;
      let shakeY = 0;
      if (activation > 0.2 && t < 5.75) {
        const mag = Math.pow(activation, 2.1) * 5.2;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
      } else if (t >= 5.5 && t < 6.05) {
        const mag = (1 - (t - 5.5) / 0.55) * 16;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
      }

      // Fade ambient mandala glow as dimensional tear opens
      const mandalaOpacity = t < 5.78 ? 1 : Math.max(0, 1 - (t - 5.78) / 0.28);

      ctx.save();
      ctx.translate(cx + shakeX, cy + shakeY);

      // 1) Deep, dark ominous emerald halo around the central point (restrained for haunting mood)
      if (mandalaOpacity > 0.01) {
        const haloRadius = maxR * (0.42 + pointProgress * 0.52 + activation * 0.42);
        const bgGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, haloRadius);
        bgGrad.addColorStop(0, `rgba(0, 196, 108, ${(0.16 + activation * 0.24) * mandalaOpacity})`);
        bgGrad.addColorStop(0.36, `rgba(0, 42, 26, ${(0.16 + activation * 0.18) * mandalaOpacity})`);
        bgGrad.addColorStop(1, "rgba(2, 4, 3, 0)");
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2) Green dust particles moving from Point 1 (upper-right) to End Point (lower-left)
      // along the exact slanted diagonal lightning fracture path
      ctx.save();
      ctx.translate(-cx, -cy);
      const startX = width * 0.67;
      const startY = -12;
      const endX = width * 0.28;
      const endY = height + 12;
      const dustFade = t < 6.8 ? 1 : Math.max(0, 1 - (t - 6.8) / 1.1);
      // Stream accelerates dramatically as activation builds toward the lightning strike
      const streamSpeedMul = 0.75 + activation * 2.6 + ripVal * 2.0;

      for (const p of dustStream) {
        p.t += p.speed * streamSpeedMul;
        if (p.t > 1) p.t -= 1;

        const alongX = startX + (endX - startX) * p.t;
        const alongY = startY + (endY - startY) * p.t;
        // Converge tightly toward the slanted seam as the strike approaches
        const spread = 1 - Math.min(0.82, activation * 0.45 + ripVal * 0.5);
        const px = alongX + p.offsetX * spread + Math.sin(t * 2.4 + p.wobble) * 9 * spread;
        const py = alongY + p.offsetY * spread + Math.cos(t * 2.1 + p.wobble) * 6 * spread;

        // Brighten near the active leading edge of the travelling energy stream
        const headGlow = t < 5.5 ? Math.max(0.25, 1 - Math.abs(p.t - ((t / 5.5) % 1)) * 2.4) : 1;
        ctx.save();
        ctx.globalAlpha = p.alpha * dustFade * headGlow * Math.max(0.3, pointProgress);
        ctx.fillStyle = p.size > 1.85 ? "#c8ffe3" : "#00D878";
        ctx.shadowColor = "#00D878";
        ctx.shadowBlur = 10 + activation * 10;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 3) THE DOOM MANDALA (progressive sacred geometry construction)
      if (mandalaBuild > 0 && mandalaOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = mandalaOpacity;

        const baseSpin = activation * activation * 0.65;

        // Ring 1 & 2: inner seal
        const r1 = easeOutCubic(clamp01(mandalaBuild / 0.28));
        ctx.save();
        ctx.rotate(baseSpin * 1.2);
        ctx.strokeStyle = "#00D878";
        ctx.shadowColor = "#00D878";
        ctx.shadowBlur = 14 + activation * 18;
        ctx.lineWidth = 2;
        drawPartialCircle(maxR * 0.19, r1);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#BFC6C5";
        drawPartialCircle(maxR * 0.23, clamp01((mandalaBuild - 0.05) / 0.25), Math.PI / 2);
        ctx.restore();

        // Layer 3: Dual interlocking hexagonal star (Doom seal geometry)
        const rHex = easeOutCubic(clamp01((mandalaBuild - 0.12) / 0.35));
        if (rHex > 0) {
          ctx.save();
          ctx.rotate(-baseSpin * 0.85);
          ctx.strokeStyle = "#00D878";
          ctx.shadowColor = "#00D878";
          ctx.shadowBlur = 14 + activation * 14;
          ctx.lineWidth = 1.65;
          drawPolygon(3, maxR * 0.44, -Math.PI / 2, rHex);
          drawPolygon(3, maxR * 0.44, Math.PI / 2, rHex);
          ctx.strokeStyle = "#9A7841";
          ctx.shadowBlur = 6;
          ctx.lineWidth = 1;
          drawPolygon(6, maxR * 0.44, 0, clamp01((mandalaBuild - 0.2) / 0.35));
          ctx.restore();
        }

        // Layer 4: 12-fold ornamental arcane lotus petals
        const rPetal = easeOutCubic(clamp01((mandalaBuild - 0.24) / 0.42));
        if (rPetal > 0) {
          ctx.save();
          ctx.rotate(baseSpin * 0.55);
          const petals = 12;
          for (let i = 0; i < petals; i++) {
            const p = clamp01(rPetal * 1.4 - (i / petals) * 0.4);
            if (p <= 0) continue;
            const a = (i / petals) * Math.PI * 2;
            ctx.save();
            ctx.rotate(a);
            ctx.strokeStyle = i % 2 === 0 ? "#00D878" : "#BFC6C5";
            ctx.shadowColor = "#00D878";
            ctx.shadowBlur = i % 2 === 0 ? 12 + activation * 16 : 4;
            ctx.lineWidth = i % 2 === 0 ? 1.5 : 0.9;
            ctx.beginPath();
            ctx.moveTo(maxR * 0.22, 0);
            const tip = maxR * (0.22 + 0.46 * p);
            ctx.quadraticCurveTo(maxR * 0.42, -maxR * 0.11 * p, tip, 0);
            ctx.quadraticCurveTo(maxR * 0.42, maxR * 0.11 * p, maxR * 0.22, 0);
            ctx.stroke();

            // Inner metallic spear line
            ctx.strokeStyle = "rgba(191,198,197,0.7)";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(maxR * 0.24, 0);
            ctx.lineTo(maxR * (0.24 + 0.38 * p), 0);
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }

        // Layer 5: Mid structural rings & 24-point radial tick dial
        const rMid = easeOutCubic(clamp01((mandalaBuild - 0.38) / 0.38));
        if (rMid > 0) {
          ctx.save();
          ctx.rotate(-baseSpin * 1.15);
          ctx.strokeStyle = "#BFC6C5";
          ctx.shadowColor = "#00D878";
          ctx.shadowBlur = 8;
          ctx.lineWidth = 1.25;
          drawPartialCircle(maxR * 0.62, rMid);
          ctx.strokeStyle = "#00D878";
          ctx.lineWidth = 2.2;
          drawPartialCircle(maxR * 0.68, clamp01((rMid - 0.12) / 0.88), Math.PI);

          const ticks = 48;
          const drawTicks = Math.floor(ticks * rMid);
          for (let i = 0; i < drawTicks; i++) {
            const a = (i / ticks) * Math.PI * 2;
            const major = i % 4 === 0;
            const inner = maxR * (major ? 0.59 : 0.625);
            const outer = maxR * (major ? 0.725 : 0.665);
            ctx.strokeStyle = major ? "#00D878" : "rgba(191,198,197,0.45)";
            ctx.lineWidth = major ? 1.8 : 0.9;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
            ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Layer 6: Outer sacred dodecagram + antique gold seal ring
        const rOuter = easeOutCubic(clamp01((mandalaBuild - 0.56) / 0.44));
        if (rOuter > 0) {
          ctx.save();
          ctx.rotate(baseSpin * 0.45);
          ctx.strokeStyle = "#00D878";
          ctx.shadowColor = "#00D878";
          ctx.shadowBlur = 16 + activation * 20;
          ctx.lineWidth = 1.8;
          drawPartialCircle(maxR * 0.84, rOuter, -Math.PI / 2);

          ctx.strokeStyle = "#9A7841";
          ctx.shadowBlur = 4;
          ctx.lineWidth = 1.1;
          drawPolygon(12, maxR * 0.84, 0, clamp01((rOuter - 0.1) / 0.9));

          ctx.strokeStyle = "#BFC6C5";
          ctx.lineWidth = 1;
          drawPolygon(4, maxR * 0.91, Math.PI / 4, clamp01((rOuter - 0.18) / 0.82));
          drawPolygon(4, maxR * 0.91, 0, clamp01((rOuter - 0.18) / 0.82));

          // Outer dashed arcane rune ring
          ctx.setLineDash([8, 12, 2, 12]);
          ctx.strokeStyle = "rgba(0, 216, 120, 0.78)";
          ctx.lineWidth = 1.4;
          drawPartialCircle(maxR * 0.98, clamp01((rOuter - 0.25) / 0.75), 0);
          ctx.setLineDash([]);

          // 12 outer glowing energy nodes
          if (rOuter > 0.55) {
            const nodeP = clamp01((rOuter - 0.55) / 0.45);
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2;
              const nx = Math.cos(a) * maxR * 0.84;
              const ny = Math.sin(a) * maxR * 0.84;
              ctx.fillStyle = "#e6fff3";
              ctx.shadowColor = "#00D878";
              ctx.shadowBlur = 16 + activation * 18;
              ctx.beginPath();
              ctx.arc(nx, ny, 2.8 * nodeP + activation * 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // Layer 7: Energy pulses & shockwave rings during activation (3.5s–5.5s)
        if (activation > 0) {
          const waveCount = 3;
          for (let w = 0; w < waveCount; w++) {
            const wp = (activation * 1.8 + w * 0.34) % 1;
            const wr = wp * maxR * 1.45;
            ctx.save();
            ctx.strokeStyle = "#00D878";
            ctx.globalAlpha = (1 - wp) * 0.6 * mandalaOpacity;
            ctx.lineWidth = 2.6 * (1 - wp);
            ctx.shadowColor = "#00D878";
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(0, 0, wr, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Travelling bright emerald bolt orbiting the mid ring
          const boltAngle = t * 5.2;
          for (let b = 0; b < 3; b++) {
            const a = boltAngle + (b * Math.PI * 2) / 3;
            const bx = Math.cos(a) * maxR * 0.68;
            const by = Math.sin(a) * maxR * 0.68;
            ctx.save();
            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = "#00D878";
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Destabilizing micro electrical arcs across the mandala
          if (activation > 0.35 && Math.random() > 0.35) {
            ctx.save();
            ctx.strokeStyle = "#ccffe6";
            ctx.shadowColor = "#00D878";
            ctx.shadowBlur = 16;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            const startA = Math.random() * Math.PI * 2;
            const endA = startA + 0.5 + Math.random() * 0.7;
            ctx.moveTo(Math.cos(startA) * maxR * 0.2, Math.sin(startA) * maxR * 0.2);
            for (let seg = 1; seg <= 4; seg++) {
              const frac = seg / 5;
              const ang = startA + (endA - startA) * frac + (Math.random() - 0.5) * 0.25;
              const rad = maxR * (0.2 + 0.7 * frac) + (Math.random() - 0.5) * 18;
              ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            }
            ctx.lineTo(Math.cos(endA) * maxR * 0.9, Math.sin(endA) * maxR * 0.9);
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.restore();
      }

      // 4) Central pulsing energy singularity point (visible 0 → 5.78s)
      if (mandalaOpacity > 0.01) {
        const pulse = 1 + Math.sin(t * (t < 3.5 ? 4.5 : 14)) * 0.18;
        const coreSize = (4.5 + pointProgress * 3 + activation * 11) * pulse;
        const coreGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, coreSize * 4.2);
        coreGrad.addColorStop(0, `rgba(240, 255, 248, ${mandalaOpacity})`);
        coreGrad.addColorStop(0.22, `rgba(0, 216, 120, ${0.95 * mandalaOpacity})`);
        coreGrad.addColorStop(0.6, `rgba(0, 216, 120, ${0.28 * mandalaOpacity})`);
        coreGrad.addColorStop(1, "rgba(0, 216, 120, 0)");
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, coreSize * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) Shattering emerald fragments during Screen Tear (5.75s → 8.0s)
      if (t >= 5.75) {
        if (!shattered) {
          shattered = true;
          const shardCount = width < 768 ? 60 : 110;
          shards = Array.from({ length: shardCount }, (_, idx) => {
            const ang = (idx / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
            const r = maxR * (0.15 + Math.random() * 0.85);
            const spd = 4 + Math.random() * 16;
            return {
              x: Math.cos(ang) * r,
              y: Math.sin(ang) * r,
              vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 5,
              vy: Math.sin(ang) * spd + (Math.random() - 0.5) * 5,
              rot: ang + Math.random(),
              vrot: (Math.random() - 0.5) * 0.22,
              len: 10 + Math.random() * 34,
              width: 1.4 + Math.random() * 3.5,
              alpha: 0.9 + Math.random() * 0.1,
              color: Math.random() > 0.25 ? "#00D878" : "#d9ffee",
            };
          });
        }

        const dtFade = clamp01(1 - tearPhase * 1.1);
        for (const sh of shards) {
          sh.x += sh.vx;
          sh.y += sh.vy;
          sh.vx *= 0.985;
          sh.vy *= 0.985;
          sh.rot += sh.vrot;
          ctx.save();
          ctx.translate(sh.x, sh.y);
          ctx.rotate(sh.rot);
          ctx.globalAlpha = sh.alpha * dtFade;
          ctx.fillStyle = sh.color;
          ctx.shadowColor = "#00D878";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(-sh.len * 0.5, 0);
          ctx.lineTo(0, -sh.width);
          ctx.lineTo(sh.len * 0.5, 0);
          ctx.lineTo(0, sh.width * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();

      if (elapsed >= TOTAL_DURATION_MS) {
        finishIntro();
      } else {
        rafRef.current = window.requestAnimationFrame(renderFrame);
      }
    };

    rafRef.current = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [finishIntro, forceReplay]);

  return (
    <div
      role="dialog"
      aria-label="Opening cinematic sequence — Valkyrie The Doom Protocol"
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-300 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Physical top-down vertical screen tear exposing live Hero webpage */}
      <ScreenTearTransition
        ripProgress={ripProgress}
        openProgress={tearOpen}
        glowIntensity={lightning}
      />

      {/* Procedural Doom Mandala Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Ultra-minimal skip button without intro wording */}
      <button
        type="button"
        onClick={handleSkip}
        className="font-tech chamfer-sm fixed right-5 bottom-5 z-[60] cursor-pointer border border-[#303938]/80 bg-[#030504]/85 px-4 py-2 text-[10px] tracking-[0.26em] text-[#BFC6C5]/80 uppercase backdrop-blur-sm transition-all hover:border-[#00D878]/70 hover:text-[#00D878]"
      >
        Skip
      </button>
    </div>
  );
}
