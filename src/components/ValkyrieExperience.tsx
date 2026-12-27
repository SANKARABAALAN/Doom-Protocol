"use client";

import React, { useCallback, useEffect, useState } from "react";
import { DoomMandalaIntro } from "@/components/intro/DoomMandalaIntro";
import { DoomHero } from "@/components/hero/DoomHero";
import { DoomCountdownSection } from "@/components/hero/DoomCountdownSection";
import { RoundsSection } from "@/components/rounds/RoundsSection";
import { PrizesSection } from "@/components/prizes/PrizesSection";
import { RegistrationSection } from "@/components/registration/RegistrationSection";
import { DoomContact } from "@/components/contact/DoomContact";
import { DoomFooter } from "@/components/layout/DoomFooter";
import { GlobalHUD } from "@/components/ui/GlobalHUD";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { AtmosphericWorld } from "@/components/effects/AtmosphericWorld";
import { doomAudio } from "@/lib/audio";

type IntroState = "checking" | "playing" | "replaying" | "done";

export function ValkyrieExperience() {
  const [introState, setIntroState] = useState<IntroState>("checking");
  const [heroKey] = useState(0);

  useEffect(() => {
    // Always play the cinematic Doom Mandala intro on page load
    setIntroState("playing");
  }, []);

  // Lock body scrolling during the 8s opening sequence
  useEffect(() => {
    if (introState === "playing" || introState === "replaying") {
      document.body.style.overflow = "hidden";
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [introState]);

  // Auto-unlock & play haunting Doom background score on first user interaction
  useEffect(() => {
    const unlock = () => {
      doomAudio.unlockAndStartSoundtrack();
    };
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true, passive: true });
    window.addEventListener("touchstart", unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroState("done");
  }, []);

  const isIntroVisible = introState === "playing" || introState === "replaying";
  const heroRevealed = introState === "done";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#030504]">
      {/* Lenis smooth scroll synced with GSAP ScrollTrigger */}
      <SmoothScroll active={heroRevealed} />

      {/* Continuous haunting snow, distant incursions & subtle energy blasts */}
      {heroRevealed && <AtmosphericWorld />}

      {/* Initial pure obsidian mask preventing any homepage flash before intro */}
      {introState === "checking" && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[70] bg-[#030504]"
        />
      )}

      {/* Floating minimal command HUD (only shown once intro completes) */}
      <GlobalHUD visible={heroRevealed} />

      {/* 8-Second Cinematic Doom Mandala Opening & Screen Tear Portal */}
      {isIntroVisible && (
        <DoomMandalaIntro
          key={heroKey}
          forceReplay={introState === "replaying"}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Seamless main cinematic world sitting directly behind the screen tear */}
      <main className="relative z-0">
        <DoomHero key={`hero-${heroKey}`} revealed={heroRevealed} />
        <DoomCountdownSection />
        <RoundsSection />
        <PrizesSection />
        <RegistrationSection />
        <DoomContact />
      </main>

      <DoomFooter />
    </div>
  );
}
