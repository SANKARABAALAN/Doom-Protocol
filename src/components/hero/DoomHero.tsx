"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { Particles } from "@/components/effects/Particles";
import { CinematicLighting } from "@/components/effects/CinematicLighting";
import { EVENT_CONFIG } from "@/lib/config";

gsap.registerPlugin(ScrollTrigger);

interface DoomHeroProps {
  revealed: boolean;
}

export function DoomHero({ revealed }: DoomHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const characterRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const hasPlayedRef = useRef(false);

  // Subtle mouse depth parallax (desktop)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  // Main arrival choreography: Doom cutout glides FULL RIGHT → LEFT, revealing text one by one
  useEffect(() => {
    if (!revealed || hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    const section = sectionRef.current;
    const bg = bgRef.current;
    const char = characterRef.current;
    const titleBlock = titleBlockRef.current;
    const meta = metaRef.current;
    if (!section || !bg || !char || !titleBlock || !meta) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.innerWidth >= 1024;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set([bg, char, titleBlock, meta], { clearProps: "all", opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Slow cinematic push-in through the monolithic throne hall
      tl.fromTo(
        bg,
        { scale: 1.12, opacity: 0.72 },
        { scale: 1.02, opacity: 1, duration: 2.8, ease: "power2.out" },
        0
      );

      // Doom starts at the FULL RIGHT edge and glides smoothly RIGHT → LEFT
      tl.fromTo(
        char,
        {
          x: isDesktop ? "58vw" : "34vw",
          y: 12,
          scale: isDesktop ? 1.06 : 1.0,
          opacity: 0.95,
          filter: "brightness(0.86) drop-shadow(-18px 0 42px rgba(0,216,120,0.34))",
        },
        {
          x: isDesktop ? "-14vw" : "0vw",
          y: 0,
          scale: 1,
          opacity: 1,
          filter: "brightness(1.04) drop-shadow(20px 0 48px rgba(0,216,120,0.22))",
          duration: 3.1,
          ease: "power2.inOut",
        },
        0.08
      );

      // Subtle breathing levitation once arrived
      gsap.to(char.querySelector(".sovereign-breathe"), {
        y: -8,
        scale: 1.012,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Reveal VALKYRIE letters one by one smoothly as Doom clears the right side
      const letters = titleBlock.querySelectorAll(".valkyrie-letter");
      tl.fromTo(
        letters,
        {
          opacity: 0,
          y: 36,
          rotateX: -48,
          filter: "blur(8px) brightness(1.8)",
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          filter: "blur(0px) brightness(1)",
          duration: 0.95,
          stagger: 0.08,
          ease: "expo.out",
        },
        0.75
      );

      // Subtitle, tagline reveal sequentially behind Doom's glide
      tl.fromTo(
        titleBlock.querySelectorAll(".hero-sub-reveal"),
        { opacity: 0, x: 28, clipPath: "inset(0 100% 0 0)" },
        {
          opacity: 1,
          x: 0,
          clipPath: "inset(0 0% 0 0)",
          duration: 0.95,
          stagger: 0.22,
          ease: "power3.out",
        },
        1.55
      );

      // Date details + Marvel trailer countdown reveal smoothly
      tl.fromTo(
        meta.querySelectorAll(".meta-reveal"),
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.16,
          ease: "power2.out",
        },
        2.25
      );

      // Scroll parallax depth exit
      gsap.to(bg, {
        yPercent: 14,
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(char, {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [revealed]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#030504]"
    >
      {/* Layer 1: Monolithic Brutalist Throne Room Background */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 origin-center will-change-transform"
        style={{
          transform: `translate3d(${parallax.x * -10}px, ${parallax.y * -6}px, 0)`,
        }}
      >
        <img
          src="/assets/doom-throne-bg.jpg"
          alt="Obsidian throne sanctuary"
          className="h-full w-full object-cover object-center opacity-70"
          style={{
            filter: "brightness(0.6) contrast(1.18) saturate(0.95) hue-rotate(8deg)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(3,5,4,0.78) 0%, rgba(0,59,39,0.22) 45%, rgba(3,5,4,0.92) 96%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[42%]"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 50% 100%, rgba(0,216,120,0.16) 0%, rgba(0,59,39,0.24) 40%, transparent 78%)",
          }}
        />
      </div>

      {/* Layer 2: Volumetric lighting & atmospheric vignette */}
      <CinematicLighting intensity="strong" beamPosition="center" />

      {/* Layer 3: Floating emerald ambient embers */}
      <Particles density={54} speed={0.42} direction="up" />

      {/* Layer 4: Transparent Cutout Doom gliding FULL RIGHT → LEFT */}
      <div
        ref={characterRef}
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 flex w-[84vw] max-w-[600px] -translate-x-1/2 items-end justify-center pt-16 lg:left-[34%] lg:w-[44vw] lg:max-w-[580px]"
        style={{
          willChange: "transform, filter, opacity",
        }}
      >
        <div
          className="sovereign-breathe relative flex h-full w-full items-end justify-center"
          style={{
            transform: `translate3d(${parallax.x * 14}px, ${parallax.y * 8}px, 0)`,
            transition: "transform 0.35s ease-out",
          }}
        >
          {/* Ambient back-rim emerald halo behind Doom */}
          <div
            aria-hidden="true"
            className="absolute bottom-[12%] h-[68%] w-[68%] rounded-full blur-[90px]"
            style={{
              background:
                "radial-gradient(circle, rgba(0,216,120,0.26) 0%, rgba(0,59,39,0.22) 48%, transparent 76%)",
            }}
          />

          <img
            src="/assets/doom-hero-cutout.png"
            alt="Doom Sovereign crossing arms"
            className="relative h-[86vh] max-h-[890px] w-auto select-none object-contain object-bottom sm:h-[90vh]"
            style={{
              filter:
                "drop-shadow(0 28px 50px rgba(0,0,0,0.92)) drop-shadow(0 0 28px rgba(0,216,120,0.2))",
              maskImage: "linear-gradient(180deg, #000 88%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(180deg, #000 88%, transparent 100%)",
            }}
          />
        </div>
      </div>

      {/* Subtle right-side readability scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[12] bg-gradient-to-t from-[#030504] via-[#030504]/45 to-transparent lg:bg-gradient-to-l lg:from-[#030504]/90 lg:via-[#030504]/45 lg:to-transparent"
      />

      {/* Layer 5: Metallic Event Title (Centered on Mobile, Right-aligned on Desktop) */}
      <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col items-center justify-end px-5 pt-24 pb-24 sm:px-10 lg:items-end lg:justify-center lg:py-24">
        <div
          ref={titleBlockRef}
          className="w-full max-w-[700px] text-center lg:text-right"
          style={{ perspective: "900px" }}
        >
          {/* Monumental VALKYRIE Title */}
          <div className="relative overflow-hidden py-1">
            <h1
              aria-label="VALKYRIE"
              className="font-display text-[clamp(2.25rem,8.4vw,6.8rem)] leading-[0.96] font-black tracking-[0.08em] uppercase sm:tracking-[0.1em]"
            >
              {EVENT_CONFIG.title.split("").map((letter, idx) => (
                <span
                  key={`${letter}-${idx}`}
                  className="valkyrie-letter metallic-title inline-block will-change-transform"
                  style={{ opacity: revealed ? undefined : 0 }}
                >
                  {letter}
                </span>
              ))}
            </h1>
            <div
              aria-hidden="true"
              className="title-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#00D878]/45 to-transparent mix-blend-screen"
            />
          </div>

          {/* Subtitle in Orbitron */}
          <h2 className="hero-sub-reveal metallic-title-emerald font-tech mt-3 text-[clamp(0.95rem,2.6vw,2.1rem)] font-bold tracking-[0.2em] uppercase sm:tracking-[0.28em]">
            {EVENT_CONFIG.subtitle}
          </h2>

          {/* Haunting Tagline — separate lines */}
          <div className="hero-sub-reveal font-sans mt-4 space-y-1.5 text-xs font-medium tracking-[0.16em] text-[#d1dbd8] uppercase sm:text-base sm:tracking-[0.22em]">
            <p>THE CHALLENGE HAS BEEN ISSUED.</p>
            <p className="text-[#00D878]/90">ONLY THE WORTHY WILL REMAIN.</p>
          </div>

          {/* Event Details */}
          <div
            ref={metaRef}
            className="mx-auto mt-6 max-w-[440px] border-t border-[#00D878]/25 pt-5 lg:mr-0 lg:ml-auto lg:mt-7 lg:max-w-[580px] lg:pt-6"
          >
            <div className="meta-reveal flex flex-col items-center gap-2 lg:items-end">
              <p className="font-tech text-sm font-semibold tracking-[0.22em] text-[#e6eceb] sm:text-lg sm:tracking-[0.24em]">
                {EVENT_CONFIG.date}
              </p>
              <p className="font-tech text-[10px] tracking-[0.16em] text-[#BFC6C5]/85 uppercase sm:text-[11px] sm:tracking-[0.22em]">
                20 TEAMS. 4 MEMBERS EACH. ONE CHALLENGE.
              </p>
              <p className="font-tech inline-flex items-center gap-2 text-[10px] tracking-[0.26em] text-[#00D878] uppercase sm:text-[11px] sm:tracking-[0.3em]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00D878] shadow-[0_0_8px_#00D878]" />
                {EVENT_CONFIG.entryFee}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to discover indicator */}
      <a
        href="#rounds"
        aria-label="Scroll to discover the three rounds"
        className="group font-tech absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[9px] tracking-[0.34em] text-[#BFC6C5]/70 uppercase transition-colors hover:text-[#00D878]"
      >
        <span>Scroll to Discover</span>
        <span className="flex h-7 w-5 items-start justify-center rounded-full border border-[#303938] p-1 group-hover:border-[#00D878]/60">
          <ChevronDown className="h-3 w-3 animate-bounce text-[#00D878]" />
        </span>
      </a>
    </section>
  );
}
