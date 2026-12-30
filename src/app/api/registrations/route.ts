import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addTrialTeam,
  getCapacity,
  getTrialSheetRows,
  resetTrialSheet,
} from "@/lib/registrationStore";

export const dynamic = "force-dynamic";

// Accepts simple trial submission ({ teamName } / { name }) OR full 4-member form submission
const simpleTrialSchema = z.object({
  name: z.string().trim().min(2, "Please enter a name.").max(64),
});

const fullRegistrationSchema = z.object({
  teamName: z.string().trim().min(2, "Team name must be at least 2 characters.").max(64),
  leaderEmail: z.string().trim().email("Provide a valid team leader email address.").max(120),
  collegeOrDept: z.string().trim().max(120).optional(),
  members: z.tuple([
    z.string().trim().min(2, "Member 1 name is required.").max(80),
    z.string().trim().min(2, "Member 2 name is required.").max(80),
    z.string().trim().min(2, "Member 3 name is required.").max(80),
    z.string().trim().min(2, "Member 4 name is required.").max(80),
  ]),
});

export async function GET(request: NextRequest) {
  try {
    const includeRows = request.nextUrl.searchParams.get("view") === "sheet";
    const capacity = await getCapacity();

    if (includeRows && !process.env.GOOGLE_APPS_SCRIPT_URL) {
      const rows = await getTrialSheetRows();
      return NextResponse.json({ ...capacity, rows }, { status: 200 });
    }

    return NextResponse.json(capacity, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to load live registration data.";
    return NextResponse.json(
      {
        error: message,
        lastUpdated: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (process.env.GOOGLE_APPS_SCRIPT_URL) {
    return NextResponse.json(
      {
        error:
          "Live Google Form mode is active. Submit registrations via the official Google Form.",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // First try simple trial payload: just { name }
  const simple = simpleTrialSchema.safeParse(body);
  if (simple.success) {
    const safeName = simple.data.name;
    const slug = safeName.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "") || "contender";
    const result = await addTrialTeam({
      teamName: safeName,
      leaderEmail: `${slug}.${Date.now()}@trial.valkyrie.local`,
      collegeOrDept: "Trial Entry",
      members: [safeName, "Pending Member 2", "Pending Member 3", "Pending Member 4"],
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(
      {
        ok: true,
        registration: result.record,
        capacity: result.capacity,
      },
      { status: 201 }
    );
  }

  // Otherwise validate full 4-member payload
  const parsed = fullRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Please enter a valid name.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const result = await addTrialTeam(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(
    {
      ok: true,
      registration: result.record,
      capacity: result.capacity,
    },
    { status: 201 }
  );
}

export async function DELETE(request: NextRequest) {
  if (process.env.GOOGLE_APPS_SCRIPT_URL) {
    return NextResponse.json(
      { error: "Reset is disabled when connected to live Google Sheets." },
      { status: 403 }
    );
  }

  const action = request.nextUrl.searchParams.get("action");
  if (action !== "reset") {
    return NextResponse.json({ error: "Unsupported operation." }, { status: 400 });
  }

  const capacity = await resetTrialSheet();
  return NextResponse.json({ ok: true, capacity }, { status: 200 });
}
