"use client";

import React, { useState } from "react";
import type { RoundSpec } from "@/lib/config";
import { doomAudio } from "@/lib/audio";

interface RoundPanelProps {
  round: RoundSpec;
  powered: boolean;
  index: number;
}

export function RoundPanel({ round, powered, index }: RoundPanelProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovered: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 9,
      ry: (x - 0.5) * 9,
      mx: x * 100,
      my: y * 100,
      hovered: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, hovered: false });
  };

  const renderThemeVisual = () => {
    const imgSrc =
      round.theme === "marvel"
        ? "/assets/round-01-doom.jpg"
        : round.theme === "code"
          ? "/assets/round-02-doom.jpg"
          : "/assets/round-03-doom.jpg";

    const imgAlt =
      round.theme === "marvel"
        ? "Doom shrouded gaze for The Marvel Trial"
        : round.theme === "code"
          ? "Doom armored gauntlets for The Code Matrix"
          : "Monolithic obsidian throne sanctuary for The Creation Protocol";

    return (
      <div className="relative h-40 overflow-hidden border border-[#00D878]/25 bg-[#030504]">
        <img
          src={imgSrc}
          alt={imgAlt}
          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          style={{
            filter: "contrast(1.06) brightness(0.92)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(3,5,4,0.12) 0%, rgba(0,59,39,0.22) 60%, rgba(3,5,4,0.88) 100%)",
          }}
        />
        <div className="holo-scanlines pointer-events-none absolute inset-0 opacity-60" />
      </div>
    );
  };

  return (
    <div
      className="group relative"
      style={{
        perspective: "1100px",
        transitionDelay: `${index * 110}ms`,
      }}
      onMouseMove={handleMove}
      onMouseEnter={() => doomAudio.playHoverTick()}
      onMouseLeave={handleLeave}
    >
      {/* Mobile vertical conduit connector */}
      <div
        aria-hidden="true"
        className={`mx-auto mb-0 h-8 w-[2px] transition-all duration-700 lg:hidden ${
          powered
            ? "bg-gradient-to-b from-[#00D878] to-[#00D878]/40 shadow-[0_0_12px_#00D878]"
            : "bg-[#303938]/50"
        }`}
      />

      {/* Energized outer chamfered border shell */}
      <div
        className={`chamfer-card relative p-[1px] transition-all duration-700 ${
          powered
            ? "bg-gradient-to-b from-[#00D878]/85 via-[#303938] to-[#00D878]/45 shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_32px_rgba(0,216,120,0.16)]"
            : "bg-[#303938]/60 opacity-60"
        }`}
        style={{
          transform: tilt.hovered
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(14px)`
            : "rotateX(0deg) rotateY(0deg) translateZ(0px)",
          transition: tilt.hovered ? "transform 0.08s ease-out" : "transform 0.5s ease-out, opacity 0.7s ease",
        }}
      >
        <article className="chamfer-card holo-scanlines relative flex h-full flex-col justify-between bg-[#070b09]/95 p-6 sm:p-7">
          {/* Dynamic cursor spotlight sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle 220px at ${tilt.mx}% ${tilt.my}%, rgba(0,216,120,0.14), transparent 70%)`,
            }}
          />

          <div className="relative z-10">
            {/* Top metadata header */}
            <div className="mb-5 flex items-center justify-between">
              <span className="font-tech inline-flex items-center gap-2 text-[10px] tracking-[0.3em] text-[#00D878] uppercase">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                    powered
                      ? "bg-[#00D878] shadow-[0_0_10px_#00D878]"
                      : "bg-[#303938]"
                  }`}
                />
                {round.number}
              </span>
            </div>

            {/* Distinct theme-specific holographic chamber visual */}
            {renderThemeVisual()}

            {/* Round Title in Bebas Neue */}
            <h3 className="metallic-title font-heading mt-6 text-4xl tracking-[0.06em] uppercase sm:text-[2.6rem]">
              {round.title}
            </h3>

            {/* Description in Inter */}
            <p className="font-sans mt-2.5 text-sm leading-relaxed text-[#e0e8e6]">
              {round.description}
            </p>

            {/* Detailed round directives */}
            <ul className="font-sans mt-4 space-y-2 text-xs leading-relaxed text-[#BFC6C5]/82">
              {round.bullets.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#00D878]/85" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Challenge footer */}
          <div className="relative z-10 mt-6 border-t border-[#303938]/80 pt-4">
            <p className="font-tech text-[10px] font-semibold tracking-[0.22em] text-[#00D878] uppercase sm:text-[11px]">
              {round.challenge}
            </p>
            <p className="font-tech mt-1 text-[9px] tracking-[0.24em] text-[#9A7841]/90 uppercase">
              {round.accentNote}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
