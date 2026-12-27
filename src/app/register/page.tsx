"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  RefreshCw,
  ShieldAlert,
  Table2,
  Trash2,
} from "lucide-react";
import type { TeamRegistrationRecord } from "@/lib/config";
import { AtmosphericWorld } from "@/components/effects/AtmosphericWorld";

interface SheetApiResponse {
  registeredCount: number;
  maxTeams: number;
  isFull: boolean;
  source: string;
  lastUpdated: string;
  rows?: TeamRegistrationRecord[];
  error?: string;
}

export default function TrialRegisterPage() {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRec, setSuccessRec] = useState<TeamRegistrationRecord | null>(null);
  const [sheet, setSheet] = useState<SheetApiResponse | null>(null);
  const [loadingSheet, setLoadingSheet] = useState(true);

  const notifyArenaTabs = () => {
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("valkyrie_registrations");
        ch.postMessage({ type: "updated", ts: Date.now() });
        ch.close();
      }
      localStorage.setItem("valkyrie_reg_updated", String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  const loadSheet = useCallback(async () => {
    setLoadingSheet(true);
    try {
      const res = await fetch("/api/registrations?view=sheet", { cache: "no-store" });
      const json = (await res.json()) as SheetApiResponse;
      if (res.ok) setSheet(json);
    } finally {
      setLoadingSheet(false);
    }
  }, []);

  useEffect(() => {
    loadSheet();
  }, [loadSheet]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessRec(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Submission failed.");
        return;
      }

      setSuccessRec(json.registration as TeamRegistrationRecord);
      setName("");
      notifyArenaTabs();
      await loadSheet();
    } catch {
      setError("Network error while recording your entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Clear all trial entries? The Battlefield will return to 00 / 20.")) {
      return;
    }
    const res = await fetch("/api/registrations?action=reset", { method: "DELETE" });
    if (res.ok) {
      setSuccessRec(null);
      notifyArenaTabs();
      await loadSheet();
    }
  };

  const handleExportCsv = () => {
    const rows = sheet?.rows ?? [];
    const header = ["Slot", "Team ID", "Name", "Timestamp"];
    const escape = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      header.join(","),
      ...rows.map((r) => [r.slot, r.teamId, r.teamName, r.submittedAt].map(escape).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "valkyrie-trial-sheet.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const isFull = Boolean(sheet?.isFull);
  const rows = sheet?.rows ?? [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030504] px-5 py-12 text-[#e6eceb] sm:px-8">
      <AtmosphericWorld />

      <div className="relative z-10 mx-auto max-w-[740px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#arena"
            className="font-sans inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#BFC6C5] uppercase transition-colors hover:text-[#00D878]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Battlefield
          </Link>
          <span className="font-tech chamfer-sm border border-[#9A7841]/60 bg-[#9A7841]/10 px-3 py-1 text-[10px] tracking-[0.2em] text-[#e3c691] uppercase">
            Trial Form · Sheet Sync Active
          </span>
        </div>

        {/* Simple Google-Form-Style Trial Entry Card: ONLY Name + Submit */}
        <div className="chamfer-card border border-[#00D878]/40 bg-[#070b09]/95 p-7 shadow-[0_28px_80px_rgba(0,0,0,0.9)] sm:p-10">
          <div className="border-b border-[#303938]/80 pb-6">
            <p className="font-tech text-[10px] tracking-[0.38em] text-[#00D878] uppercase">
              VALKYRIE — THE DOOM PROTOCOL
            </p>
            <h1 className="metallic-title font-heading mt-3 text-4xl tracking-[0.1em] uppercase sm:text-6xl">
              Claim Your Slot
            </h1>
            <p className="font-sans mt-3 text-sm leading-relaxed text-[#BFC6C5]/80">
              Trial registration mode: enter a name and submit to immediately lock the
              next emerald seat in the 4×5 Battlefield theatre. Swap in your live Google
              Form URL anytime via <code className="text-[#00D878]">NEXT_PUBLIC_GOOGLE_FORM_URL</code>.
            </p>
            <p className="font-tech mt-4 text-xs tracking-[0.22em] text-[#00D878] uppercase">
              Slots Claimed: {String(sheet?.registeredCount ?? 0).padStart(2, "0")} /{" "}
              {sheet?.maxTeams ?? 20}
            </p>
          </div>

          {successRec && (
            <div className="mt-6 flex items-start gap-3 border border-[#00D878]/65 bg-[#003B27]/35 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00D878]" />
              <div className="space-y-1 text-sm">
                <p className="font-tech text-xs font-semibold tracking-[0.2em] text-[#00D878] uppercase">
                  Slot {String(successRec.slot).padStart(2, "0")} Claimed — {successRec.teamId}
                </p>
                <p className="font-sans text-[#e6eceb]">
                  <strong>{successRec.teamName}</strong> is now etched into the Battlefield.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 flex items-start gap-3 border border-[#9A7841]/70 bg-[#9A7841]/15 p-4">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#e3c691]" />
              <p className="font-sans text-sm text-[#f3e1bd]">{error}</p>
            </div>
          )}

          {isFull ? (
            <div className="mt-8 border border-[#9A7841]/50 bg-[#0d100e] p-8 text-center">
              <p className="font-heading text-4xl tracking-[0.14em] text-[#00D878] uppercase">
                Arena Full
              </p>
              <p className="font-sans mt-2 text-xs text-[#BFC6C5]/75">
                All 20 slots are permanently sealed.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="contender-name"
                  className="font-tech mb-2.5 block text-[11px] tracking-[0.26em] text-[#00D878] uppercase"
                >
                  Name *
                </label>
                <input
                  id="contender-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name or team name"
                  className="font-sans w-full border border-[#303938] bg-[#030504] px-4 py-3.5 text-base text-[#e6eceb] outline-none transition-colors focus:border-[#00D878]"
                />
              </div>

              <div className="energy-button-wrap chamfer-sm inline-block">
                <button
                  type="submit"
                  disabled={submitting}
                  className="font-sans chamfer-sm relative z-10 cursor-pointer bg-[#06140e] px-10 py-3.5 text-sm font-semibold tracking-[0.24em] text-[#e6fff3] uppercase transition-colors hover:bg-[#0b261a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Sealing Slot..." : "Submit"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Linked Trial Sheet Ledger */}
        <section
          id="sheet"
          className="chamfer-card mt-10 border border-[#303938]/90 bg-[#050807]/95 p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#303938]/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Table2 className="h-5 w-5 text-[#00D878]" />
              <h2 className="font-heading text-2xl tracking-[0.12em] uppercase">
                Linked Sheet Responses
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={loadSheet}
                className="font-tech chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[#303938] bg-[#0a0f0d] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#BFC6C5] uppercase hover:border-[#00D878]/60 hover:text-[#00D878]"
              >
                <RefreshCw className={`h-3 w-3 ${loadingSheet ? "animate-spin" : ""}`} />
                Sync
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={rows.length === 0}
                className="font-tech chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[#303938] bg-[#0a0f0d] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#BFC6C5] uppercase hover:border-[#00D878]/60 hover:text-[#00D878] disabled:opacity-40"
              >
                <Download className="h-3 w-3" />
                CSV
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={rows.length === 0}
                className="font-tech chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[#9A7841]/50 bg-[#0a0f0d] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#e3c691] uppercase hover:border-[#9A7841] disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="font-sans w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="font-tech border-b border-[#00D878]/30 text-[10px] text-[#00D878]">
                  <th className="py-2.5 pr-4">SLOT</th>
                  <th className="py-2.5 pr-4">ID</th>
                  <th className="py-2.5 pr-4">NAME</th>
                  <th className="py-2.5">TIMESTAMP</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#BFC6C5]/45">
                      No entries recorded yet. Submit a name above to claim Slot 01.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.teamId} className="border-b border-[#303938]/50 text-[#d8e1df]">
                      <td className="font-tech py-3 pr-4 font-bold text-[#00D878]">
                        {String(r.slot).padStart(2, "0")}
                      </td>
                      <td className="font-tech py-3 pr-4 text-[11px] text-[#BFC6C5]">
                        {r.teamId}
                      </td>
                      <td className="py-3 pr-4 font-semibold">{r.teamName}</td>
                      <td className="py-3 text-[#BFC6C5]/60">
                        {new Date(r.submittedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
