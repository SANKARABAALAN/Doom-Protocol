"use client";

import React from "react";
import { TeamSeat } from "./TeamSeat";

interface TheatreSlot {
  slot: number;
  occupied: boolean;
  teamId?: string;
  teamLabel?: string;
}

interface TheatreVisualizationProps {
  slots: TheatreSlot[];
  registeredCount: number;
  maxTeams: number;
  loading: boolean;
  isFull: boolean;
}

/**
 * Clean 4 rows × 5 seats cinema-theatre seating visualization (20 team slots).
 * Purely visual telemetry — individual seat selection is disabled.
 */
export function TheatreVisualization({
  slots,
  registeredCount,
  maxTeams,
  loading,
  isFull,
}: TheatreVisualizationProps) {
  const safeSlots: TheatreSlot[] =
    slots.length === maxTeams
      ? slots
      : Array.from({ length: maxTeams }, (_, i) => ({
          slot: i + 1,
          occupied: false,
        }));

  // 4 rows (A–D) × 5 seats per row = 20 team slots
  const rows = [0, 1, 2, 3].map((r) => ({
    label: String.fromCharCode(65 + r),
    seats: safeSlots.slice(r * 5, r * 5 + 5),
  }));

  const fillPct = Math.round((registeredCount / maxTeams) * 100);

  return (
    <div className="relative mx-auto mt-10 w-full max-w-[820px] sm:mt-12">
      <div className="chamfer-card relative overflow-hidden border border-[#303938]/80 bg-gradient-to-b from-[#070d0a] via-[#040706] to-[#030504] px-3 pt-8 pb-9 shadow-[0_32px_90px_rgba(0,0,0,0.92)] sm:px-10 sm:pt-12 sm:pb-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-[280px] w-[92%] -translate-x-1/2 rounded-full blur-[110px]"
          style={{
            background: isFull
              ? "radial-gradient(ellipse, rgba(0,216,120,0.34) 0%, transparent 72%)"
              : "radial-gradient(ellipse, rgba(0,216,120,0.2) 0%, rgba(0,59,39,0.22) 45%, transparent 76%)",
          }}
        />

        {/* Cinema Screen */}
        <div className="relative mx-auto mb-10 max-w-[600px]">
          <div
            className="relative h-14 overflow-hidden rounded-b-[40%] border-b-2 border-[#00D878]/80 bg-gradient-to-b from-[#00D878]/26 via-[#003B27]/35 to-transparent shadow-[0_14px_45px_rgba(0,216,120,0.32)] sm:h-16"
            style={{
              transform: "perspective(500px) rotateX(-22deg)",
            }}
          >
            <div className="holo-scanlines flex h-full w-full items-center justify-center px-4 text-center">
              <span className="font-heading text-lg tracking-[0.22em] text-[#e6fff3]/95 uppercase drop-shadow-[0_0_16px_rgba(0,216,120,0.85)] sm:text-2xl">
                {loading
                  ? "SUMMONING BATTLEFIELD..."
                  : isFull
                    ? "THE BATTLEFIELD IS SEALED"
                    : "WELCOME TO THE BATTLEFIELD"}
              </span>
            </div>
          </div>
          <div className="mx-auto mt-3 h-[1px] w-[72%] bg-gradient-to-r from-transparent via-[#00D878]/45 to-transparent" />
        </div>

        {/* Clean 4 × 5 Team Seat Grid */}
        <div
          className="relative mx-auto max-w-[640px]"
          style={{
            perspective: "1150px",
          }}
        >
          <div
            className="space-y-4 sm:space-y-5"
            style={{
              transform: "rotateX(14deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {rows.map((row, rowIdx) => (
              <div
                key={row.label}
                className="flex items-center gap-1.5 sm:gap-5"
              >
                <span className="font-tech w-3 text-center text-[8px] tracking-[0.1em] text-[#BFC6C5]/45 sm:w-4 sm:text-[10px] sm:tracking-[0.2em]">
                  {row.label}
                </span>

                <div className="grid flex-1 grid-cols-5 gap-1.5 sm:gap-4">
                  {row.seats.map((seat, colIdx) => (
                    <TeamSeat
                      key={seat.slot}
                      slot={seat.slot}
                      occupied={seat.occupied}
                      delayIndex={rowIdx * 5 + colIdx}
                    />
                  ))}
                </div>

                <span className="font-tech w-3 text-center text-[8px] tracking-[0.1em] text-[#BFC6C5]/45 sm:w-4 sm:text-[10px] sm:tracking-[0.2em]">
                  {row.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Legend & Capacity Bar */}
        <div className="relative z-10 mx-auto mt-10 max-w-[540px] border-t border-[#303938]/70 pt-5">
          <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#151d1a]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#003B27] via-[#00D878] to-[#9dffd0] shadow-[0_0_16px_#00D878] transition-all duration-1000"
              style={{ width: `${fillPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 font-tech text-[10px] tracking-[0.2em] uppercase">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-2 text-[#00D878]">
                <span className="h-2.5 w-2.5 rounded-[2px] border border-[#00D878] bg-[#00D878]/35 shadow-[0_0_8px_#00D878]" />
                Registered Team
              </span>
              <span className="inline-flex items-center gap-2 text-[#BFC6C5]/55">
                <span className="h-2.5 w-2.5 rounded-[2px] border border-[#303938] bg-[#141a18]" />
                Open Slot
              </span>
            </div>
            <span className="text-[#BFC6C5]/60">
              1 Seat = 1 Team (4 Members)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
