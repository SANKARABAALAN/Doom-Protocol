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
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 sm:px-8">
        <a
          href="#hero"
          className="group flex items-center gap-3 transition-opacity hover:opacity-95"
        >
          {/* Doom face emblem logo */}
          <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#00D878]/45 bg-[#003B27]/35 shadow-[0_0_18px_rgba(0,216,120,0.22)]">
            <img
              src="/assets/doom-logo-face.png"
              alt="Doom Emblem"
              className="h-9 w-9 object-contain object-center transition-transform duration-300 group-hover:scale-110"
            />
          </span>
          <span className="font-display text-sm font-bold tracking-[0.22em] text-[#e6eceb] uppercase sm:text-base">
            VALKYRIE
          </span>
          <span className="font-tech hidden text-[10px] tracking-[0.24em] text-[#00D878]/80 sm:inline">
            // 04.01.2027
          </span>
        </a>

        <nav className="font-sans flex items-center gap-5 text-[11px] font-medium tracking-[0.18em] text-[#BFC6C5]/85 uppercase sm:gap-8 sm:text-xs">
          <a href="#rounds" className="transition-colors hover:text-[#00D878]">
            Rounds
          </a>
          <a href="#prizes" className="transition-colors hover:text-[#00D878]">
            Prizes
          </a>
          <a href="#arena" className="transition-colors hover:text-[#00D878]">
            Battlefield
          </a>
          <a href="#contact" className="hidden transition-colors hover:text-[#00D878] sm:inline">
            Summon Council
          </a>
        </nav>
      </div>
    </header>
  );
}
