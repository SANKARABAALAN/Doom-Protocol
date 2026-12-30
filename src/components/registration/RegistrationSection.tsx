"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { EVENT_CONFIG, type CapacityResponse } from "@/lib/config";
import { TheatreVisualization } from "./TheatreVisualization";
import { doomAudio } from "@/lib/audio";

export function RegistrationSection() {
  const [data, setData] = useState<CapacityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const registerHref = EVENT_CONFIG.googleFormUrl;

  const fetchCapacity = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/registrations", { cache: "no-store" });
      const json = (await res.json()) as CapacityResponse & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Unable to sync live capacity.");
      }
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Live data unavailable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCapacity(false);

    // Automatic polling every 5 seconds for live Google Sheet synchronization
    const timer = window.setInterval(() => fetchCapacity(true), 5000);

    // Instant cross-tab sync when someone submits the trial form in a new tab
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("valkyrie_registrations");
      channel.onmessage = () => {
        fetchCapacity(true);
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "valkyrie_reg_updated") fetchCapacity(true);
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.clearInterval(timer);
      if (channel) channel.close();
      window.removeEventListener("storage", onStorage);
    };
  }, [fetchCapacity]);

  const count = data?.registeredCount ?? 0;
  const maxTeams = data?.maxTeams ?? EVENT_CONFIG.maxTeams;
  const isFull = Boolean(data?.isFull);
  const paddedCount = String(count).padStart(2, "0");

  return (
    <section
      id="arena"
      className="relative w-full overflow-hidden bg-[#030504] py-24 sm:py-32"
    >
      {/* Top seam divider */}
      <div
        aria-hidden="true"
        className="mx-auto mb-20 h-[1px] max-w-[1120px] bg-gradient-to-r from-transparent via-[#00D878]/35 to-transparent"
      />

      {/* Ambient deep emerald radial floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[48%] left-1/2 h-[640px] w-[960px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[160px]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(0,59,39,0.28) 0%, rgba(0,216,120,0.08) 46%, transparent 74%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10">
        {/* Heading + Live Counter */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-tech text-[10px] tracking-[0.42em] text-[#00D878] uppercase sm:text-xs">
            Live Roster Telemetry
          </p>

          <h2 className="metallic-title font-heading mt-4 text-5xl tracking-[0.08em] uppercase sm:text-7xl">
            The Arena Capacity
          </h2>

          {/* Large crisp counter in Orbitron */}
          <div className="mt-7 inline-flex flex-wrap items-baseline justify-center gap-2 border-y border-[#00D878]/30 px-5 py-4 sm:gap-3 sm:px-8">
            <span className="font-tech text-3xl font-bold tracking-[0.08em] text-[#00D878] drop-shadow-[0_0_20px_rgba(0,216,120,0.5)] sm:text-6xl sm:tracking-[0.1em]">
              {loading && !data ? "--" : paddedCount}
            </span>
            <span className="font-tech text-lg text-[#BFC6C5]/60 sm:text-3xl">/</span>
            <span className="font-tech text-2xl font-semibold tracking-[0.08em] text-[#BFC6C5] sm:text-4xl sm:tracking-[0.1em]">
              {maxTeams}
            </span>
            <span className="font-tech w-full text-center text-[10px] tracking-[0.24em] text-[#BFC6C5]/80 uppercase sm:ml-2 sm:w-auto sm:text-xs">
              Teams Claimed
            </span>
          </div>

          {error && (
            <p className="font-tech mt-3 text-xs text-[#9A7841]">
              {error}
            </p>
          )}
        </div>

        {/* PROMINENT COMMON REGISTER NOW BUTTON (ABOVE Theatre Visualization) */}
        <div className="mt-10 flex flex-col items-center gap-4">
          {isFull ? (
            <div className="chamfer-sm border border-[#9A7841]/70 bg-[#0d100e] px-10 py-4 text-center">
              <p className="font-display text-lg font-bold tracking-[0.26em] text-[#00D878] uppercase sm:text-xl">
                ARENA FULL
              </p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.22em] text-[#BFC6C5]/65 uppercase">
                All 20 team slots are permanently locked
              </p>
            </div>
          ) : (
            <div className="energy-button-wrap chamfer-sm group transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(0,216,120,0.38)]">
              <a
                href={registerHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => doomAudio.playActivationPulse()}
                onMouseEnter={() => doomAudio.playHoverTick()}
                className="chamfer-sm relative z-10 inline-flex items-center gap-3.5 bg-gradient-to-b from-[#0b1913] to-[#040a07] px-10 py-4 font-display text-base font-bold tracking-[0.28em] text-[#e6fff3] uppercase transition-colors group-hover:from-[#0e261b] group-hover:to-[#04100b] sm:px-14 sm:py-5 sm:text-lg"
              >
                <span>Register Now</span>
                <ArrowUpRight className="h-5 w-5 text-[#00D878] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-5 font-mono text-[10px] tracking-[0.2em] text-[#BFC6C5]/60 uppercase">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00D878]/80" />
              4 Members Per Team · Free Entry
            </span>
          </div>
        </div>

        {/* 20-Seat Cinema Theatre Visualization */}
        <TheatreVisualization
          slots={data?.slots ?? []}
          registeredCount={count}
          maxTeams={maxTeams}
          loading={loading}
          isFull={isFull}
        />
      </div>
    </section>
  );
}
