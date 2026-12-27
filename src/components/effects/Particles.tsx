"use client";

import React, { useEffect, useRef } from "react";

interface ParticlesProps {
  density?: number;
  speed?: number;
  color?: string;
  secondaryColor?: string;
  className?: string;
  direction?: "up" | "drift";
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  alphaSpeed: number;
  secondary: boolean;
}

export function Particles({
  density = 46,
  speed = 0.45,
  color = "#00D878",
  secondaryColor = "#BFC6C5",
  className = "",
  direction = "up",
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const count = prefersReduced ? Math.floor(density * 0.25) : isMobile ? Math.floor(density * 0.45) : density;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.45,
        vx: (Math.random() - 0.5) * speed * 0.85,
        vy:
          direction === "up"
            ? -(Math.random() * speed * 1.15 + 0.12)
            : (Math.random() - 0.5) * speed * 0.7,
        alpha: Math.random() * 0.65 + 0.1,
        alphaSpeed: (Math.random() * 0.015 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        secondary: Math.random() > 0.72,
      }));
    };

    resize();
    seed();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha += p.alphaSpeed;
          if (p.alpha <= 0.06 || p.alpha >= 0.78) {
            p.alphaSpeed *= -1;
          }
          if (p.y < -12) {
            p.y = height + 10;
            p.x = Math.random() * width;
          } else if (p.y > height + 12) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 10;
          if (p.x > width + 12) p.x = -10;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0.05, Math.min(0.85, p.alpha));
        ctx.fillStyle = p.secondary ? secondaryColor : color;
        ctx.shadowColor = p.secondary ? secondaryColor : color;
        ctx.shadowBlur = p.r * 5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced) draw();
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [color, density, direction, secondaryColor, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
