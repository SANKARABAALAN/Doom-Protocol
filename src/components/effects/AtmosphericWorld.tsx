"use client";

import React, { useEffect, useRef } from "react";

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  wobble: number;
}

interface BlastPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface IncursionRift {
  points: Array<{ x: number; y: number }>;
  alpha: number;
  life: number;
  maxLife: number;
}

/**
 * Continuous haunting global atmosphere running behind the entire website:
 * - Cold ash / falling snow drifting diagonally
 * - Distant subtle emerald energy blasts / volumetric pulses
 * - Rare thin dimensional incursion rifts crackling softly at the horizon edges
 * Intentionally low-contrast so it enriches immersion without hurting readability.
 */
export function AtmosphericWorld() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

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

    const snowCount = width < 768 ? 55 : 115;
    const snow: SnowFlake[] = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.9 + 0.55,
      vx: Math.random() * 0.45 + 0.12,
      vy: Math.random() * 0.95 + 0.45,
      alpha: Math.random() * 0.38 + 0.09,
      wobble: Math.random() * Math.PI * 2,
    }));

    const blasts: BlastPulse[] = [];
    const rifts: IncursionRift[] = [];

    const spawnBlast = () => {
      // Keep blasts primarily near edges/horizon so text stays crisp
      const sideX = Math.random() > 0.5 ? Math.random() * 0.28 : 0.72 + Math.random() * 0.28;
      blasts.push({
        x: sideX * width,
        y: (0.18 + Math.random() * 0.64) * height,
        radius: 12,
        maxRadius: Math.min(width, height) * (0.28 + Math.random() * 0.22),
        alpha: 0.2 + Math.random() * 0.14,
        life: 0,
        maxLife: 1.9 + Math.random() * 1.4,
      });
    };

    const spawnRift = () => {
      const startX = (Math.random() > 0.5 ? 0.1 + Math.random() * 0.18 : 0.72 + Math.random() * 0.18) * width;
      const startY = Math.random() * height * 0.35;
      const segs = 7;
      const pts: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
      let cx = startX;
      let cy = startY;
      for (let i = 0; i < segs; i++) {
        cx += (Math.random() - 0.5) * 44;
        cy += 24 + Math.random() * 34;
        pts.push({ x: cx, y: cy });
      }
      rifts.push({
        points: pts,
        alpha: 0.36 + Math.random() * 0.2,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.1,
      });
    };

    let lastTime = performance.now();
    let blastTimer = 1.6;
    let riftTimer = 3.2;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      // Periodic subtle distant blasts & incursion fractures
      blastTimer -= dt;
      if (blastTimer <= 0) {
        spawnBlast();
        blastTimer = 3.4 + Math.random() * 3.8;
      }

      riftTimer -= dt;
      if (riftTimer <= 0) {
        spawnRift();
        riftTimer = 4.5 + Math.random() * 4.5;
      }

      // Render distant energy blasts / pulses
      for (let i = blasts.length - 1; i >= 0; i--) {
        const b = blasts[i];
        b.life += dt;
        const p = b.life / b.maxLife;
        if (p >= 1) {
          blasts.splice(i, 1);
          continue;
        }
        const curR = b.radius + (b.maxRadius - b.radius) * Math.pow(p, 0.65);
        const fade = Math.sin(p * Math.PI) * b.alpha;

        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, curR);
        g.addColorStop(0, `rgba(0, 216, 120, ${fade * 0.55})`);
        g.addColorStop(0.42, `rgba(0, 59, 39, ${fade * 0.35})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, curR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle expanding shock ring
        ctx.save();
        ctx.strokeStyle = `rgba(0, 216, 120, ${fade * 0.45})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, curR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Render thin dimensional incursion cracks
      for (let i = rifts.length - 1; i >= 0; i--) {
        const r = rifts[i];
        r.life += dt;
        const p = r.life / r.maxLife;
        if (p >= 1) {
          rifts.splice(i, 1);
          continue;
        }
        const flicker = Math.sin(p * Math.PI) * (0.75 + Math.random() * 0.25);
        ctx.save();
        ctx.globalAlpha = r.alpha * flicker;
        ctx.strokeStyle = "#00D878";
        ctx.shadowColor = "#00D878";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        r.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.strokeStyle = "#d9ffee";
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.restore();
      }

      // Render falling cold snow / ash flakes
      for (const s of snow) {
        s.x += s.vx + Math.sin(t * 0.75 + s.wobble) * 0.25;
        s.y += s.vy;
        if (s.y > height + 10) {
          s.y = -10;
          s.x = Math.random() * width;
        }
        if (s.x > width + 10) s.x = -10;
        if (s.x < -10) s.x = width + 10;

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.r > 1.7 ? "#d9e8e2" : "#9bd4ba";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
    />
  );
}
