"use client";

import React from "react";
import { Award, Crown, Shield } from "lucide-react";

/**
 * Sovereign Prizes section positioned directly underneath the Rounds section.
 * Features Doom seated on the throne at the center representing 1st Prize,
 * flanked by 2nd Prize (left) and 3rd Prize (right), with the official Note below.
 */
export function PrizesSection() {
  return (
    <section
      id="prizes"
      className="relative w-full overflow-hidden bg-[#030504] py-24 sm:py-32"
    >
      {/* Top seam divider */}
      <div
        aria-hidden="true"
        className="mx-auto mb-20 h-[1px] max-w-[1120px] bg-gradient-to-r from-transparent via-[#9A7841]/55 to-transparent"
      />

      {/* Ambient gold-emerald throne glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[46%] left-1/2 h-[640px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(154,120,65,0.16) 0%, rgba(0,59,39,0.26) 44%, transparent 74%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="metallic-title font-heading text-5xl tracking-[0.1em] uppercase sm:text-7xl">
            Prizes
          </h2>
          <p className="font-sans mt-3 text-sm tracking-[0.12em] text-[#BFC6C5]/80 sm:text-base">
            The throne claims only one victor. All others stand witness.
          </p>
        </div>

        {/* Podium Composition: 2nd (Left) · Doom Throne + 1st (Center) · 3rd (Right) */}
        <div className="mt-14 grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-7">
          {/* LEFT: 2ND PRIZE */}
          <div className="order-2 lg:order-1 lg:col-span-3 lg:pb-10">
            <div className="chamfer-card border border-[#BFC6C5]/40 bg-gradient-to-b from-[#111715]/95 via-[#070b0a]/95 to-[#030504] p-7 text-center shadow-[0_22px_60px_rgba(0,0,0,0.85)] transition-all duration-500 hover:-translate-y-1 hover:border-[#BFC6C5]/75">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#BFC6C5]/50 bg-[#1a2220]/60">
                <Award className="h-6 w-6 text-[#BFC6C5]" />
              </div>
              <p className="font-tech text-[10px] tracking-[0.34em] text-[#BFC6C5]/80 uppercase">
                Runner-Up
              </p>
              <h3 className="metallic-title font-heading mt-2 text-4xl tracking-[0.08em] uppercase sm:text-5xl">
                2nd Prize
              </h3>
              <div className="mx-auto my-4 h-[1px] w-16 bg-[#BFC6C5]/35" />
              <p className="font-sans text-xs leading-relaxed text-[#BFC6C5]/75">
                Honored for commanding execution across the trials.
              </p>
            </div>
          </div>

          {/* CENTER: 1ST PRIZE — SITTING ON THE THRONE */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="chamfer-card relative overflow-hidden border border-[#9A7841]/75 bg-[#050806] shadow-[0_32px_95px_rgba(0,0,0,0.95),0_0_50px_rgba(154,120,65,0.2)]">
              {/* Doom sitting in the throne artwork */}
              <div className="relative aspect-[16/13] w-full overflow-hidden">
                <img
                  src="/assets/doom-throne-prizes.jpg"
                  alt="Doom seated on the sovereign throne"
                  className="h-full w-full object-cover object-top"
                  style={{
                    filter: "contrast(1.06) brightness(0.95)",
                  }}
                />
                {/* Soft bottom obsidian blend for crisp 1st Prize pedestal */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(3,5,4,0.12) 0%, rgba(3,5,4,0.08) 45%, rgba(3,5,4,0.96) 100%)",
                  }}
                />
              </div>

              {/* 1st Prize throne plaque directly beneath Doom */}
              <div className="relative z-10 -mt-12 px-6 pb-8 text-center sm:px-8">
                <div className="mx-auto mb-3 flex h-13 w-13 items-center justify-center rounded-full border border-[#9A7841] bg-[#0b0e0c]/95 shadow-[0_0_26px_rgba(154,120,65,0.45)]">
                  <Crown className="h-6 w-6 text-[#e4c481]" />
                </div>
                <p className="font-tech text-[11px] font-semibold tracking-[0.38em] text-[#e4c481] uppercase">
                  Champion of the Throne
                </p>
                <h3 className="metallic-title-emerald font-display mt-2 text-4xl font-black tracking-[0.14em] uppercase sm:text-5xl">
                  1st Prize
                </h3>
                <p className="font-sans mt-3 text-sm font-medium tracking-[0.1em] text-[#d9e5e1]">
                  Trophy &amp; Winner Certificates
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: 3RD PRIZE */}
          <div className="order-3 lg:col-span-3 lg:pb-10">
            <div className="chamfer-card border border-[#9A7841]/45 bg-gradient-to-b from-[#13110d]/95 via-[#070908]/95 to-[#030504] p-7 text-center shadow-[0_22px_60px_rgba(0,0,0,0.85)] transition-all duration-500 hover:-translate-y-1 hover:border-[#9A7841]/80">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#9A7841]/55 bg-[#1b160e]/60">
                <Shield className="h-6 w-6 text-[#b89252]" />
              </div>
              <p className="font-tech text-[10px] tracking-[0.34em] text-[#b89252]/90 uppercase">
                Second Runner-Up
              </p>
              <h3 className="metallic-title font-heading mt-2 text-4xl tracking-[0.08em] uppercase sm:text-5xl">
                3rd Prize
              </h3>
              <div className="mx-auto my-4 h-[1px] w-16 bg-[#9A7841]/40" />
              <p className="font-sans text-xs leading-relaxed text-[#BFC6C5]/75">
                Recognized among the final contenders standing.
              </p>
            </div>
          </div>
        </div>

        {/* Official Note Block */}
        <div className="chamfer-sm mx-auto mt-12 max-w-[780px] border border-[#00D878]/30 bg-[#050b08]/90 px-6 py-6 sm:px-9">
          <p className="font-tech mb-3 text-xs font-semibold tracking-[0.32em] text-[#00D878] uppercase">
            Note:
          </p>
          <ol className="font-sans space-y-2.5 text-sm leading-relaxed text-[#d4dfdc] sm:text-base">
            <li>
              <span className="font-tech mr-2 text-xs text-[#00D878]">1)</span>
              Team securing 1st place will get trophy and Winner certificates.
            </li>
            <li>
              <span className="font-tech mr-2 text-xs text-[#00D878]">2)</span>
              2nd and 3rd place teams will get Winner certificates.
            </li>
            <li>
              <span className="font-tech mr-2 text-xs text-[#00D878]">3)</span>
              All participants will get participation certificate.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
