"use client";

import React, { useEffect, useState } from "react";

interface GlobalHUDProps {
  visible: boolean;
}

export function GlobalHUD({ visible }: GlobalHUDProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "border-b border-[#00D878]/15 bg-[#030504]/82 backdrop-blur-md"
          : "bg-gradient-to-b from-[#030504]/85 via-[#030504]/30 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-3.5">
        <a
          href="#hero"
          className="group flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-95 sm:gap-3"
        >
          {/* Doom face emblem logo */}
          <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#00D878]/45 bg-[#003B27]/35 shadow-[0_0_18px_rgba(0,216,120,0.22)] sm:h-10 sm:w-10">
            <img
              src="/assets/doom-logo-face.png"
              alt="Doom Emblem"
              className="h-7 w-7 object-contain object-center transition-transform duration-300 group-hover:scale-110 sm:h-9 sm:w-9"
            />
          </span>
          <span className="font-display text-xs font-bold tracking-[0.18em] text-[#e6eceb] uppercase sm:text-base sm:tracking-[0.22em]">
            VALKYRIE
          </span>
          <span className="font-tech hidden text-[10px] tracking-[0.24em] text-[#00D878]/80 md:inline">
            // 04.01.2027
          </span>
        </a>

        <nav className="font-sans flex items-center gap-3.5 text-[10px] font-medium tracking-[0.14em] text-[#BFC6C5]/85 uppercase sm:gap-7 sm:text-xs sm:tracking-[0.18em]">
          <a href="#rounds" className="whitespace-nowrap transition-colors hover:text-[#00D878]">
            Rounds
          </a>
          <a href="#prizes" className="whitespace-nowrap transition-colors hover:text-[#00D878]">
            Prizes
          </a>
          <a href="#arena" className="hidden whitespace-nowrap transition-colors hover:text-[#00D878] sm:inline">
            Battlefield
          </a>
          <a href="#contact" className="hidden whitespace-nowrap transition-colors hover:text-[#00D878] md:inline">
            Summon Council
          </a>
        </nav>
      </div>
    </header>
  );
}
