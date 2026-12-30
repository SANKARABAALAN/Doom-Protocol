import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { EVENT_CONFIG, type CapacityResponse, type TeamRegistrationRecord } from "@/lib/config";

const DEFAULT_SHEET_ID = "1fvpbK7khJFJa2pzmSskSYkcO1S_670TMM8XanWwqJXo";
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "valkyrie-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "trial-registrations.json");

/**
 * Minimal RFC-4180 compliant CSV parser that safely handles quoted fields
 * containing commas and embedded newlines (such as Google Form header questions).
 */
function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

async function fetchPublicSheetCapacity(sheetId: string): Promise<CapacityResponse> {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&t=${Date.now()}`;
  const res = await fetch(csvUrl, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
    },
  });

  if (!res.ok) {
    throw new Error(`Google Sheet CSV returned HTTP ${res.status}`);
  }

  const csvText = await res.text();
  const rows = parseCsvRows(csvText);

  // Header row is rows[0]:
  // [Timestamp, Team Name, Team Size, Team Lead Name, Student ID, Email, Mobile, ...]
  const dataRows = rows.slice(1);
  const seenNames = new Set<string>();
  const seenEmails = new Set<string>();
  const validTeams: Array<{ timestamp?: string }> = [];

  for (const cols of dataRows) {
    const timestamp = (cols[0] || "").trim();
    const teamName = (cols[1] || "").trim();
    const leadEmail = (cols[5] || "").trim().toLowerCase();

    // Skip blank or deleted rows
    if (!teamName) continue;

    // Deduplicate identical team names or lead emails so double submits don't consume 2 slots
    const nameKey = teamName.toLowerCase();
    if (seenNames.has(nameKey)) continue;
    if (leadEmail && seenEmails.has(leadEmail)) continue;

    seenNames.add(nameKey);
    if (leadEmail) seenEmails.add(leadEmail);

    validTeams.push({ timestamp: timestamp || undefined });
    if (validTeams.length >= EVENT_CONFIG.maxTeams) break;
  }

  const count = validTeams.length;
  const slots = Array.from({ length: EVENT_CONFIG.maxTeams }, (_, i) => {
    const slotNum = i + 1;
    const match = validTeams[i];
    return {
      slot: slotNum,
      occupied: Boolean(match),
      teamId: match ? `VLK-${String(slotNum).padStart(2, "0")}` : undefined,
      // Privacy-safe public label only: never expose team names, emails, IDs, or phones
      teamLabel: `TEAM SLOT ${String(slotNum).padStart(2, "0")}`,
      submittedAt: match?.timestamp,
    };
  });

  return {
    registeredCount: count,
    maxTeams: EVENT_CONFIG.maxTeams,
    isFull: count >= EVENT_CONFIG.maxTeams,
    lastUpdated: new Date().toISOString(),
    source: "google-sheets",
    slots,
  };
}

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
 * Priority order for live capacity:
 * 1. GOOGLE_APPS_SCRIPT_URL env var (if explicitly configured)
 * 2. Live public Google Sheet CSV export (GOOGLE_SHEET_ID env var or event sheet ID)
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

  const sheetId = process.env.GOOGLE_SHEET_ID?.trim() || DEFAULT_SHEET_ID;
  return fetchPublicSheetCapacity(sheetId);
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

  if (records.some((r) => r.teamName.trim().toLowerCase() === normalizedName)) {
    return { ok: false, status: 409, error: "A team with this name is already registered." };
  }
  if (records.some((r) => r.leaderEmail.trim().toLowerCase() === normalizedEmail)) {
    return { ok: false, status: 409, error: "This leader email has already registered a team." };
  }

  const cleanMembers = input.members.map((m) => m.trim()) as [string, string, string, string];
  if (cleanMembers.some((m) => m.length < 2)) {
    return { ok: false, status: 400, error: "All 4 team members must be provided with valid names." };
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
