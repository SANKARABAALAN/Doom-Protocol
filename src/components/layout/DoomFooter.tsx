"use client";

import React from "react";
import { EVENT_CONFIG } from "@/lib/config";

export function DoomFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#00D878]/25 bg-[#020403]">
      {/* Subtle metallic top sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00D878]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[220px] w-[720px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(0,59,39,0.28) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-6 py-16 sm:px-10 sm:py-20">
        <div className="flex flex-col items-center text-center">
          {/* Emblem */}
          <div className="mb-5 flex h-10 w-10 items-center justify-center border border-[#00D878]/50 bg-[#003B27]/30">
            <span className="h-3 w-3 rotate-45 bg-[#00D878] shadow-[0_0_16px_#00D878]" />
          </div>

          <h2 className="metallic-title font-display text-3xl font-black tracking-[0.18em] uppercase sm:text-5xl">
            {EVENT_CONFIG.title}
          </h2>
          <p className="metallic-title-emerald font-tech mt-2 text-xs font-bold tracking-[0.34em] uppercase sm:text-sm">
            {EVENT_CONFIG.subtitle}
          </p>

          {/* Structured Event Protocol Specs */}
          <div className="font-tech mt-10 grid w-full max-w-[820px] grid-cols-2 gap-4 border-y border-[#303938]/80 py-6 text-[10px] tracking-[0.22em] text-[#BFC6C5] uppercase sm:grid-cols-4 sm:text-[11px]">
            <div className="space-y-1">
              <p className="text-[9px] text-[#00D878]/80">Date</p>
              <p className="font-semibold text-[#e6eceb]">{EVENT_CONFIG.date}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[9px] text-[#00D878]/80">Admission</p>
              <p className="font-semibold text-[#e6eceb]">{EVENT_CONFIG.footerEntry}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[9px] text-[#00D878]/80">Team Size</p>
              <p className="font-semibold text-[#e6eceb]">4 MEMBERS</p>
            </div>
            <div className="space-y-1">
              <p className="text-[9px] text-[#00D878]/80">Maximum Capacity</p>
              <p className="font-semibold text-[#e6eceb]">20 TEAMS</p>
            </div>
          </div>

          {/* Credit line */}
          <p className="mt-8 font-mono text-[10px] tracking-[0.32em] text-[#9A7841] uppercase">
            {EVENT_CONFIG.credit}
          </p>
          <p className="mt-2 font-mono text-[9px] tracking-[0.24em] text-[#BFC6C5]/40 uppercase">
            © 2027 VALKYRIE — THE DOOM PROTOCOL
          </p>
        </div>
      </div>
    </footer>
  );
}
