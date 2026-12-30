"use client";

import React, { useEffect, useState } from "react";

const TARGET_DATE_MS = new Date("2027-01-04T00:00:00+05:30").getTime();

function computeTimeLeft() {
  const diff = Math.max(0, TARGET_DATE_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    expired: diff === 0,
  };
}

/**
 * Standalone Marvel-trailer-style countdown section positioned
 * directly beneath the Hero event description.
 */
export function DoomCountdownSection() {
  const [timeLeft, setTimeLeft] = useState(computeTimeLeft);

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="countdown"
      className="relative w-full overflow-hidden border-y border-[#00D878]/18 bg-[#030504] py-20 sm:py-24"
    >
      {/* Subtle ambient emerald horizon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(0,59,39,0.28) 0%, rgba(0,216,120,0.06) 42%, transparent 74%)",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-[980px] flex-col items-center px-6 text-center sm:px-10">
        <p className="font-tech text-xs font-semibold tracking-[0.42em] text-[#BFC6C5]/90 uppercase sm:text-sm">
          Doom Will Return In{" "}
          <span className="text-[#00D878] drop-shadow-[0_0_16px_rgba(0,216,120,0.55)]">
            Valkyrie
          </span>
        </p>

        {timeLeft.expired ? (
          <p className="font-heading metallic-title mt-8 text-4xl tracking-[0.18em] uppercase sm:text-6xl">
            The Protocol Has Begun
          </p>
        ) : (
          <div className="mt-8 grid w-full max-w-[680px] grid-cols-4 items-center gap-2 border-y border-[#00D878]/35 bg-[#040907]/80 px-3 py-6 shadow-[0_0_50px_rgba(0,216,120,0.12)] backdrop-blur-sm sm:mt-9 sm:flex sm:w-auto sm:justify-center sm:gap-8 sm:px-12 sm:py-9">
            {[
              { value: timeLeft.days, label: "DAYS" },
              { value: timeLeft.hours, label: "HOURS" },
              { value: timeLeft.minutes, label: "MINUTES" },
              { value: timeLeft.seconds, label: "SECONDS" },
            ].map((unit, i) => (
              <React.Fragment key={unit.label}>
                <div className="flex flex-col items-center sm:min-w-[100px]">
                  <span className="metallic-title-emerald font-tech text-2xl font-extrabold tracking-[0.06em] sm:text-6xl sm:tracking-[0.1em]">
                    {unit.value}
                  </span>
                  <span className="font-tech mt-1.5 text-[7px] tracking-[0.18em] text-[#BFC6C5]/75 uppercase sm:mt-2 sm:text-[10px] sm:tracking-[0.34em]">
                    {unit.label}
                  </span>
                </div>
                {i < 3 && (
                  <span className="font-tech -mt-5 hidden animate-pulse text-2xl text-[#00D878]/70 sm:inline sm:text-4xl">
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        <p className="font-tech mt-6 text-[10px] tracking-[0.34em] text-[#9A7841]/90 uppercase sm:text-[11px]">
          4 January 2027
        </p>
      </div>
    </section>
  );
}
