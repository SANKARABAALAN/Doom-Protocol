"use client";

import React from "react";

interface TeamSeatProps {
  slot: number;
  occupied: boolean;
  delayIndex: number;
}

/**
 * Pure visual telemetry seat representing ONE complete 4-member team.
 * Intentionally non-interactive: visitors can NEVER click or reserve seats.
 */
export function TeamSeat({ slot, occupied, delayIndex }: TeamSeatProps) {
  const code = String(slot).padStart(2, "0");

  return (
    <div
      aria-label={`Team Slot ${code}: ${occupied ? "Registered" : "Available"}`}
      className="pointer-events-none select-none"
      style={{
        transitionDelay: `${delayIndex * 28}ms`,
      }}
    >
      <div
        className={`relative flex aspect-[1.05/1] flex-col items-center justify-between rounded-t-[8px] rounded-b-[4px] border p-1 transition-all duration-700 sm:aspect-[1.08/1] sm:rounded-t-[10px] sm:p-2.5 ${
          occupied
            ? "border-[#00D878] bg-gradient-to-b from-[#00D878]/32 via-[#003B27]/78 to-[#03160f] shadow-[0_0_24px_rgba(0,216,120,0.42),inset_0_1px_0_rgba(200,255,228,0.55)]"
            : "border-[#303938]/90 bg-gradient-to-b from-[#1a2220]/90 via-[#0d1211]/95 to-[#060908] shadow-[inset_0_1px_0_rgba(191,198,197,0.08)]"
        }`}
      >
        {/* Headrest cushion */}
        <div
          className={`h-[26%] w-[78%] rounded-t-[5px] border-b transition-colors duration-700 ${
            occupied
              ? "border-[#00D878]/60 bg-[#00D878]/26"
              : "border-[#303938] bg-[#161d1b]"
          }`}
        />

        {/* Metallic armrests + seat slot ID */}
        <div className="relative flex w-full flex-1 items-center justify-center">
          <span
            className={`absolute left-0 h-[72%] w-[4px] rounded-sm ${
              occupied ? "bg-[#00D878]/75" : "bg-[#303938]"
            }`}
          />
          <span
            className={`font-tech text-[10px] font-bold tracking-[0.1em] sm:text-xs sm:tracking-[0.18em] ${
              occupied
                ? "text-[#e6fff3] drop-shadow-[0_0_8px_rgba(0,216,120,0.9)]"
                : "text-[#BFC6C5]/40"
            }`}
          >
            {code}
          </span>
          <span
            className={`absolute right-0 h-[72%] w-[4px] rounded-sm ${
              occupied ? "bg-[#00D878]/75" : "bg-[#303938]"
            }`}
          />
        </div>

        {/* Lower base bar indicator */}
        <div
          className={`h-[4px] w-[86%] rounded-full transition-all duration-700 ${
            occupied
              ? "bg-[#00D878] shadow-[0_0_10px_#00D878]"
              : "bg-[#232b2a]"
          }`}
        />
      </div>

      {/* Tiny slot status micro-label */}
      <p
        className={`mt-1 whitespace-nowrap text-center font-tech text-[6.5px] tracking-[0.08em] uppercase sm:mt-1.5 sm:text-[9px] sm:tracking-[0.18em] ${
          occupied ? "text-[#00D878]" : "text-[#BFC6C5]/35"
        }`}
      >
        {occupied ? "LOCKED" : `SLOT ${code}`}
      </p>
    </div>
  );
}
