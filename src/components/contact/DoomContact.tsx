"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Phone, User } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/config";
import { Particles } from "@/components/effects/Particles";

gsap.registerPlugin(ScrollTrigger);

export function DoomContact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sovereignRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sov = sovereignRef.current;
    const panel = panelRef.current;
    if (!section || !sov || !panel) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set([sov, panel], { clearProps: "all", opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      // Sovereign rises dramatically out of emerald mist from below
      gsap.fromTo(
        sov,
        { yPercent: 34, opacity: 0.25, scale: 0.94 },
        {
          yPercent: 0,
          opacity: 1,
          scale: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "center 52%",
            scrub: 0.8,
          },
        }
      );

      // Holographic transmission panel materializes beside the head
      gsap.fromTo(
        panel,
        { opacity: 0, x: 40, scale: 0.96 },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 1.0,
          ease: "expo.out",
          scrollTrigger: {
            trigger: section,
            start: "top 58%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#030504] pt-24 pb-0 sm:pt-32"
    >
      {/* Top atmospheric separator */}
      <div
        aria-hidden="true"
        className="mx-auto mb-16 h-[1px] max-w-[1120px] bg-gradient-to-r from-transparent via-[#00D878]/35 to-transparent"
      />

      {/* Rising emerald smoke atmosphere from bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%]"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 32% 100%, rgba(0,216,120,0.22) 0%, rgba(0,59,39,0.28) 38%, transparent 74%)",
        }}
      />
      <Particles density={40} speed={0.55} direction="up" className="opacity-70" />

      <div className="relative z-10 mx-auto max-w-[1320px] px-6 sm:px-10">
        <div className="relative grid min-h-[540px] grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:items-center lg:gap-4">
          {/* LEFT / CENTER-LEFT: Sovereign Bust rising from emerald smoke */}
          <div className="relative order-2 flex justify-center lg:order-1 lg:col-span-5 lg:justify-start">
            <div
              ref={sovereignRef}
              className="relative w-full max-w-[440px] will-change-transform lg:max-w-[500px]"
            >
              {/* Upward emerald rim spotlight behind helm */}
              <div
                aria-hidden="true"
                className="absolute inset-x-6 bottom-6 h-[72%] rounded-full blur-[85px]"
                style={{
                  background:
                    "radial-gradient(circle, rgba(0,216,120,0.34) 0%, rgba(0,59,39,0.25) 45%, transparent 74%)",
                }}
              />
              <img
                src="/assets/doom-sovereign-contact.jpg"
                alt="Hooded sovereign addressing the visitor from shadow"
                className="character-mask-contact relative z-10 block h-auto w-full select-none object-contain object-bottom opacity-95"
                style={{
                  filter:
                    "contrast(1.12) brightness(0.92) drop-shadow(0 -12px 45px rgba(0,216,120,0.18))",
                }}
              />
            </div>

            {/* Animated horizontal transmission signal connecting helm → holographic panel (desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 48"
              className="pointer-events-none absolute top-[28%] right-[-88px] z-20 hidden w-[160px] lg:block"
            >
              <path
                d="M 0 24 L 46 24 L 62 12 L 106 36 L 122 24 L 180 24"
                fill="none"
                stroke="#00D878"
                strokeWidth="2"
                strokeOpacity="0.65"
                strokeDasharray="6 6"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="24"
                  to="0"
                  dur="1.4s"
                  repeatCount="indefinite"
                />
              </path>
              <circle cx="0" cy="24" r="4" fill="#00D878" />
              <circle cx="180" cy="24" r="4" fill="#e6fff3" />
            </svg>
          </div>

          {/* RIGHT: Futuristic Holographic Speech/Transmission Panel */}
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-7 lg:justify-start lg:pb-16 lg:pl-12">
            <div ref={panelRef} className="relative w-full max-w-[600px]">
              {/* Angular comic-inspired holographic speech notch pointing toward sovereign */}
              <div
                aria-hidden="true"
                className="absolute top-16 -left-4 hidden h-8 w-8 rotate-45 border-b border-l border-[#00D878]/70 bg-[#050e0a] lg:block"
              />

              <div className="chamfer-card relative border border-[#00D878]/55 bg-gradient-to-br from-[#07140e]/95 via-[#050907]/95 to-[#030605]/95 p-7 shadow-[0_28px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(0,216,120,0.14)] backdrop-blur-md sm:p-9">
                {/* Scanlines */}
                <div className="holo-scanlines pointer-events-none absolute inset-0" />

                <div className="relative z-10">
                  <div className="font-tech mb-5 flex items-center justify-between border-b border-[#00D878]/25 pb-3 text-[10px] tracking-[0.28em] text-[#00D878] uppercase">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 animate-ping rounded-full bg-[#00D878]" />
                      Sovereign Broadcast
                    </span>
                    <span className="text-[#BFC6C5]/55">CH // 04.01.27</span>
                  </div>

                  {/* Primary Haunting Sovereign Transmission Quote */}
                  <blockquote className="metallic-title font-heading text-3xl leading-[1.06] tracking-[0.06em] uppercase sm:text-5xl">
                    &ldquo;QUESTIONS? SPEAK. THE COUNCIL SHALL ANSWER.&rdquo;
                  </blockquote>

                  <p className="font-sans mt-5 text-xs font-medium tracking-[0.22em] text-[#BFC6C5]/85 uppercase">
                    FOR QUERIES, CONTACT THE EVENT COORDINATORS
                  </p>

                  {/* Coordinator Channels */}
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {EVENT_CONFIG.coordinators.map((coord) => (
                      <div
                        key={coord.id}
                        className="chamfer-sm border border-[#303938] bg-[#030504]/85 p-4 transition-colors hover:border-[#00D878]/55"
                      >
                        <p className="font-mono text-[10px] tracking-[0.26em] text-[#00D878] uppercase">
                          {coord.label}
                        </p>
                        <div className="mt-3 space-y-2 text-sm">
                          <p className="flex items-center gap-2 text-[#e6eceb]">
                            <User className="h-3.5 w-3.5 text-[#9A7841]" />
                            <span className="font-mono text-xs text-[#BFC6C5]/65">
                              Name:
                            </span>
                            <span className="font-semibold tracking-wider">
                              {coord.name}
                            </span>
                          </p>
                          <p className="flex items-center gap-2 text-[#BFC6C5]">
                            <Phone className="h-3.5 w-3.5 text-[#00D878]/80" />
                            <span className="font-mono text-xs text-[#BFC6C5]/65">
                              Phone:
                            </span>
                            <span className="font-mono text-xs tracking-wider text-[#BFC6C5]/85">
                              {coord.phone}
                            </span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
