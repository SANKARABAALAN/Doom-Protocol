"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ROUNDS } from "@/lib/config";
import { EnergyCore } from "./EnergyCore";
import { EnergyBranch } from "./EnergyBranch";
import { RoundPanel } from "./RoundPanel";
import { Particles } from "@/components/effects/Particles";

gsap.registerPlugin(ScrollTrigger);

export function RoundsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [branchProgress, setBranchProgress] = useState(0);
  const [coreCharge, setCoreCharge] = useState(0.25);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setBranchProgress(1);
      setCoreCharge(1);
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top 78%",
      end: "center 38%",
      scrub: 0.6,
      onUpdate: (self) => {
        const p = self.progress;
        setCoreCharge(Math.min(1, p * 1.25));
        setBranchProgress(Math.min(1, Math.max(0, (p - 0.08) / 0.85)));
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  const activeIndex =
    branchProgress > 0.88 ? 2 : branchProgress > 0.56 ? 1 : branchProgress > 0.25 ? 0 : -1;

  return (
    <section
      id="rounds"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#030504] py-24 sm:py-32"
    >
      {/* Top gradient seam linking seamlessly from Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#030504] via-[#003B27]/12 to-transparent"
      />
      <Particles density={32} speed={0.28} direction="drift" className="opacity-65" />

      {/* Subtle radial core ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[22%] left-1/2 h-[540px] w-[780px] -translate-x-1/2 rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(0,216,120,0.14) 0%, rgba(0,59,39,0.2) 45%, transparent 74%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="metallic-title font-heading text-5xl tracking-[0.08em] uppercase sm:text-7xl">
            Three Trials. One Reckoning.
          </h2>
          <p className="font-sans mt-4 text-sm leading-relaxed text-[#BFC6C5]/80 sm:text-base">
            All power flows from a single iron core. Survive what breaks lesser minds.
          </p>
        </div>

        {/* Central 3D React Three Fiber Energy Core */}
        <div className="mt-12 sm:mt-14">
          <EnergyCore charge={coreCharge} />
        </div>

        {/* Three Organic Energy Conduits radiating downward */}
        <EnergyBranch progress={branchProgress} activeIndex={activeIndex} />

        {/* Three Activated Round Chambers */}
        <div className="mt-6 grid grid-cols-1 gap-7 lg:mt-0 lg:grid-cols-3 lg:gap-8">
          {ROUNDS.map((round, idx) => (
            <RoundPanel
              key={round.id}
              round={round}
              index={idx}
              powered={
                idx === 0
                  ? branchProgress > 0.25
                  : idx === 1
                    ? branchProgress > 0.56
                    : branchProgress > 0.85
              }
            />
          ))}
        </div>

        {/* Closing Sovereign Battle Motto */}
        <p className="font-tech mt-14 text-center text-xs font-semibold tracking-[0.34em] text-[#00D878] uppercase drop-shadow-[0_0_16px_rgba(0,216,120,0.45)] sm:text-sm">
          THINK SMART. CODE SMARTER. CONQUER VALKYRIE.
        </p>
      </div>
    </section>
  );
}
