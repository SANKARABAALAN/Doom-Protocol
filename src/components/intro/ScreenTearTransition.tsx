"use client";

import React from "react";

interface ScreenTearTransitionProps {
  /** 0→1 slanted lightning rip progress from upper-right toward lower-left */
  ripProgress: number;
  /** 0→1 separation pulling both torn sides wide open */
  openProgress: number;
  /** 0→1 intensity of emerald-white glow along the fresh jagged tear edge */
  glowIntensity: number;
}

// Slanted off-center lightning seam (starts upper-right ~67%, slashes diagonally to ~28% bottom-left)
const SLANT_SEAM: Array<[number, number]> = [
  [67.0, 0],
  [63.2, 10],
  [60.8, 19],
  [54.6, 29],
  [56.4, 38],
  [48.5, 49],
  [44.2, 59],
  [40.8, 70],
  [34.5, 81],
  [31.8, 91],
  [28.0, 100],
];

function buildLeftClip(openEase: number, ripP: number): string {
  const gapMax = openEase * 76;
  const pts: string[] = ["0% 0%"];
  for (let i = 0; i < SLANT_SEAM.length; i++) {
    const [sx, sy] = SLANT_SEAM[i];
    const active = Math.min(1, Math.max(0, (ripP * 100 - sy + 20) / 28));
    const verticalWeight = 1.0 - (sy / 100) * 0.2;
    const x = sx - gapMax * verticalWeight * active;
    pts.push(`${x.toFixed(2)}% ${sy}%`);
  }
  pts.push("0% 100%");
  return `polygon(${pts.join(", ")})`;
}

function buildRightClip(openEase: number, ripP: number): string {
  const gapMax = openEase * 76;
  const pts: string[] = ["100% 0%"];
  for (let i = 0; i < SLANT_SEAM.length; i++) {
    const [sx, sy] = SLANT_SEAM[i];
    const active = Math.min(1, Math.max(0, (ripP * 100 - sy + 20) / 28));
    const verticalWeight = 1.0 - (sy / 100) * 0.2;
    const x = sx + gapMax * verticalWeight * active;
    pts.push(`${x.toFixed(2)}% ${sy}%`);
  }
  pts.push("100% 100%");
  return `polygon(${pts.join(", ")})`;
}

function buildSvgSeamPath(upToProgress: number, sideShift = 0): string {
  const maxY = Math.min(100, Math.max(0, upToProgress * 100));
  const cmds: string[] = [];
  for (let i = 0; i < SLANT_SEAM.length; i++) {
    const [sx, sy] = SLANT_SEAM[i];
    if (sy > maxY) {
      if (i > 0) {
        const [px, py] = SLANT_SEAM[i - 1];
        const frac = (maxY - py) / Math.max(0.01, sy - py);
        const ix = px + (sx - px) * frac + sideShift * 10 * (1 - maxY / 145);
        cmds.push(`L ${ix.toFixed(1)} ${(maxY * 10).toFixed(1)}`);
      }
      break;
    }
    const shift = sideShift * 10 * (1 - sy / 145);
    cmds.push(`${i === 0 ? "M" : "L"} ${(sx * 10 + shift).toFixed(1)} ${(sy * 10).toFixed(1)}`);
  }
  return cmds.join(" ");
}

/**
 * Slanted off-center diagonal lightning tear:
 * Strikes from upper-right across the screen at a violent diagonal angle
 * (NOT dead-center vertical), then rips both torn obsidian halves apart
 * to expose the live Hero scene with Doom gliding right → left.
 */
export function ScreenTearTransition({
  ripProgress,
  openProgress,
  glowIntensity,
}: ScreenTearTransitionProps) {
  const openEase =
    openProgress < 0.5
      ? 2 * openProgress * openProgress
      : 1 - Math.pow(-2 * openProgress + 2, 2) / 2;

  const leftClip = buildLeftClip(openEase, ripProgress);
  const rightClip = buildRightClip(openEase, ripProgress);

  const shift = openEase * 76;
  const leftEdgePath = buildSvgSeamPath(ripProgress, -shift);
  const rightEdgePath = buildSvgSeamPath(ripProgress, shift);

  const opacity = openProgress >= 0.98 ? 0 : 1 - Math.max(0, (openEase - 0.82) / 0.18);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity }}
    >
      {/* Left Torn Obsidian Slab */}
      <div
        className="absolute inset-0 bg-[#030504]"
        style={{
          clipPath: leftClip,
          WebkitClipPath: leftClip,
          filter:
            glowIntensity > 0.02
              ? `drop-shadow(${12 + glowIntensity * 14}px 0 ${18 + glowIntensity * 22}px rgba(0, 216, 120, ${0.6 * glowIntensity}))`
              : "none",
          willChange: "clip-path, filter",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(110deg, rgba(3,5,4,1) 0%, rgba(3,5,4,0.92) 72%, rgba(0,59,39,0.22) 100%)",
          }}
        />
      </div>

      {/* Right Torn Obsidian Slab */}
      <div
        className="absolute inset-0 bg-[#030504]"
        style={{
          clipPath: rightClip,
          WebkitClipPath: rightClip,
          filter:
            glowIntensity > 0.02
              ? `drop-shadow(-${12 + glowIntensity * 14}px 0 ${18 + glowIntensity * 22}px rgba(0, 216, 120, ${0.6 * glowIntensity}))`
              : "none",
          willChange: "clip-path, filter",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(290deg, rgba(3,5,4,1) 0%, rgba(3,5,4,0.92) 72%, rgba(0,59,39,0.22) 100%)",
          }}
        />
      </div>

      {/* Glowing slanted emerald-white lightning seam */}
      {ripProgress > 0.01 && glowIntensity > 0.01 && (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          style={{
            opacity: Math.min(1, glowIntensity),
            mixBlendMode: "screen",
          }}
        >
          <defs>
            <filter id="slantedTearGlow" x="-40%" y="-10%" width="180%" height="120%">
              <feGaussianBlur stdDeviation="8" result="b1" />
              <feGaussianBlur stdDeviation="18" result="b2" />
              <feMerge>
                <feMergeNode in="b2" />
                <feMergeNode in="b1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g filter="url(#slantedTearGlow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={leftEdgePath} stroke="#00D878" strokeWidth={openEase < 0.08 ? 17 : 9.5} />
            <path d={leftEdgePath} stroke="#eafff5" strokeWidth={openEase < 0.08 ? 5.2 : 2.8} />
            {openEase > 0.01 && (
              <>
                <path d={rightEdgePath} stroke="#00D878" strokeWidth={9.5} />
                <path d={rightEdgePath} stroke="#eafff5" strokeWidth={2.8} />
              </>
            )}
            {openEase < 0.25 && (
              <circle
                cx="670"
                cy="6"
                r={14 + (1 - openEase * 4) * 20}
                fill="#eafff5"
                opacity={1 - openEase * 4}
              />
            )}
          </g>
        </svg>
      )}
    </div>
  );
}
