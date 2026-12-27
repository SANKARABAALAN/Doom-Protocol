import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { EVENT_CONFIG, type CapacityResponse, type TeamRegistrationRecord } from "@/lib/config";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "valkyrie-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "trial-registrations.json");

async function ensureDb(): Promise<TeamRegistrationRecord[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, "[]", "utf-8");
    return [];
  }
}

async function saveDb(records: TeamRegistrationRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(records, null, 2), "utf-8");
}

function buildCapacityFromRecords(
  records: TeamRegistrationRecord[],
  source: "google-sheets" | "trial-sheet"
): CapacityResponse {
  const valid = records.slice(0, EVENT_CONFIG.maxTeams);
  const slots = Array.from({ length: EVENT_CONFIG.maxTeams }, (_, i) => {
    const slotNum = i + 1;
    const rec = valid[i];
    if (rec) {
      return {
        slot: slotNum,
        occupied: true,
        teamId: rec.teamId,
        // Public-safe label only: never expose emails/phones/private details
        teamLabel: `TEAM SLOT ${String(slotNum).padStart(2, "0")}`,
        submittedAt: rec.submittedAt,
      };
    }
    return {
      slot: slotNum,
      occupied: false,
      teamLabel: `TEAM SLOT ${String(slotNum).padStart(2, "0")}`,
    };
  });

  return {
    registeredCount: valid.length,
    maxTeams: EVENT_CONFIG.maxTeams,
    isFull: valid.length >= EVENT_CONFIG.maxTeams,
    lastUpdated: new Date().toISOString(),
    source,
    slots,
  };
}

/**
 * Fetches capacity from Google Apps Script Web App if configured,
 * otherwise reads the local trial JSON ledger (never returns fake numbers).
 */
export async function getCapacity(): Promise<CapacityResponse> {
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();

  if (appsScriptUrl) {
    const res = await fetch(appsScriptUrl, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      throw new Error(`Google Sheets bridge returned HTTP ${res.status}`);
    }

    const remote = (await res.json()) as Partial<CapacityResponse>;
    const count = Math.min(
      EVENT_CONFIG.maxTeams,
      Math.max(0, Number(remote.registeredCount ?? 0))
    );

    const slots = Array.from({ length: EVENT_CONFIG.maxTeams }, (_, i) => {
      const slotNum = i + 1;
      const remoteSlot = remote.slots?.[i];
      const occupied = remoteSlot ? Boolean(remoteSlot.occupied) : slotNum <= count;
      return {
        slot: slotNum,
        occupied,
        teamId: remoteSlot?.teamId,
        teamLabel: `TEAM SLOT ${String(slotNum).padStart(2, "0")}`,
        submittedAt: remoteSlot?.submittedAt,
      };
    });

    return {
      registeredCount: count,
      maxTeams: EVENT_CONFIG.maxTeams,
      isFull: count >= EVENT_CONFIG.maxTeams,
      lastUpdated: remote.lastUpdated || new Date().toISOString(),
      source: "google-sheets",
      slots,
    };
  }

  const records = await ensureDb();
  return buildCapacityFromRecords(records, "trial-sheet");
}

export async function getTrialSheetRows(): Promise<TeamRegistrationRecord[]> {
  return ensureDb();
}

export interface AddTeamInput {
  teamName: string;
  leaderEmail: string;
  collegeOrDept?: string;
  members: [string, string, string, string];
}

export async function addTrialTeam(
  input: AddTeamInput
): Promise<{ ok: true; record: TeamRegistrationRecord; capacity: CapacityResponse } | { ok: false; status: number; error: string }> {
  const records = await ensureDb();

  if (records.length >= EVENT_CONFIG.maxTeams) {
    return {
      ok: false,
      status: 409,
      error: "ARENA FULL. Maximum capacity of 20 valid teams has been reached.",
    };
  }

  const normalizedName = input.teamName.trim().toLowerCase();
  const normalizedEmail = input.leaderEmail.trim().toLowerCase();

  const duplicateName = records.some(
    (r) => r.teamName.trim().toLowerCase() === normalizedName
  );
  if (duplicateName) {
    return {
      ok: false,
      status: 409,
      error: "A team with this name is already registered.",
    };
  }

  const duplicateEmail = records.some(
    (r) => r.leaderEmail.trim().toLowerCase() === normalizedEmail
  );
  if (duplicateEmail) {
    return {
      ok: false,
      status: 409,
      error: "This leader email has already registered a team.",
    };
  }

  const cleanMembers = input.members.map((m) => m.trim()) as [string, string, string, string];
  if (cleanMembers.some((m) => m.length < 2)) {
    return {
      ok: false,
      status: 400,
      error: "All 4 team members must be provided with valid names.",
    };
  }

  const slot = records.length + 1;
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  const record: TeamRegistrationRecord = {
    slot,
    teamId: `VLK-${String(slot).padStart(2, "0")}-${suffix}`,
    teamName: input.teamName.trim(),
    leaderEmail: input.leaderEmail.trim(),
    collegeOrDept: input.collegeOrDept?.trim() || "",
    members: cleanMembers,
    submittedAt: new Date().toISOString(),
    source: "trial-sheet",
  };

  records.push(record);
  await saveDb(records);

  return {
    ok: true,
    record,
    capacity: buildCapacityFromRecords(records, "trial-sheet"),
  };
}

export async function resetTrialSheet(): Promise<CapacityResponse> {
  await saveDb([]);
  return buildCapacityFromRecords([], "trial-sheet");
}
