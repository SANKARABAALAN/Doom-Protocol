"use client";

import React from "react";

interface CinematicLightingProps {
  intensity?: "subtle" | "medium" | "strong";
  beamPosition?: "left" | "center" | "right";
  className?: string;
}

export function CinematicLighting({
  intensity = "medium",
  beamPosition = "center",
  className = "",
}: CinematicLightingProps) {
  const opacityMap = {
    subtle: "opacity-35",
    medium: "opacity-60",
    strong: "opacity-85",
  };

  const posMap = {
    left: "left-[-10%]",
    center: "left-1/2 -translate-x-1/2",
    right: "right-[-10%]",
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Volumetric emerald shaft */}
      <div
        className={`absolute -top-24 h-[680px] w-[720px] rounded-full blur-[130px] ${opacityMap[intensity]} ${posMap[beamPosition]}`}
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,216,120,0.22) 0%, rgba(0,59,39,0.28) 42%, transparent 74%)",
        }}
      />

      {/* Secondary angled volumetric light ray */}
      <div
        className="absolute -top-32 left-1/2 h-[140%] w-[48%] -translate-x-1/2 -rotate-12 opacity-25 blur-[60px]"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,216,120,0.24) 0%, rgba(0,59,39,0.1) 45%, transparent 80%)",
        }}
      />

      {/* Subtle architectural noise dot matrix */}
      <div className="film-grain absolute inset-0 opacity-30" />

      {/* Cinematic obsidian vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 32%, rgba(3,5,4,0.72) 78%, rgba(3,5,4,0.96) 100%)",
        }}
      />
    </div>
  );
}
