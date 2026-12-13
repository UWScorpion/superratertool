import { NextResponse, NextRequest } from "next/server";
import { auth as getSession } from "@/app/auth";
import {
  appendSheetValues,
  BatchCellUpdate,
  batchGetSheetValues,
  batchUpdateSheetValues,
  getSheetValues,
  isValidRange,
  updateSheetValue,
} from "@/app/lib/sheets/client";

const ALLOWED_CHANGELOG_SHEETS = new Set(["RosterChange", "ProjectChange"]);

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = request.nextUrl.searchParams.get("range");
  const batchGet = request.nextUrl.searchParams.get("batchGet");

  try {
    if (batchGet === "batchGet") {
      const data = await batchGetSheetValues(["Sheet1!B2:C2"]);
      return NextResponse.json({ data, batchGet });
    }

    if (!isValidRange(range)) {
      return NextResponse.json(
        { error: "Invalid or missing range parameter" },
        { status: 400 }
      );
    }

    const data = await getSheetValues(range);
    return NextResponse.json({ data });
  } catch (e) {
    console.error("GET /api/roster error:", e);
    return NextResponse.json(
      { error: "Failed to fetch sheet data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = request.nextUrl.searchParams.get("range");
  if (!isValidRange(range)) {
    return NextResponse.json(
      { error: "Invalid or missing range parameter" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    if (!Array.isArray(body)) {
      return NextResponse.json(
        { error: "Request body must be an array of values" },
        { status: 400 }
      );
    }

    const data = await appendSheetValues(range, body);
    return NextResponse.json({ data });
  } catch (e) {
    console.error("POST /api/roster error:", e);
    return NextResponse.json(
      { error: "Failed to append sheet row" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = request.nextUrl.searchParams.get("range");
  if (!isValidRange(range)) {
    return NextResponse.json(
      { error: "Invalid or missing range parameter" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const data = await updateSheetValue(range, String(body ?? ""));
    return NextResponse.json({ data });
  } catch (e) {
    console.error("PUT /api/roster error:", e);
    return NextResponse.json(
      { error: "Failed to update sheet cell" },
      { status: 500 }
    );
  }
}

interface PatchUpdateItem {
  range: string;
  value: string;
  rowNum?: number;
  displayRowNum?: number;
  label?: string;
}

export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      updates?: PatchUpdateItem[];
      changeLogSheet?: string;
    };

    const updates = body.updates;
    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: "updates must be a non-empty array" },
        { status: 400 }
      );
    }

    const cellUpdates: BatchCellUpdate[] = [];
    for (const item of updates) {
      if (!isValidRange(item.range)) {
        return NextResponse.json(
          { error: `Invalid range: ${String(item.range)}` },
          { status: 400 }
        );
      }
      cellUpdates.push({
        range: item.range,
        value: String(item.value ?? ""),
      });
    }

    if (body.changeLogSheet) {
      if (!ALLOWED_CHANGELOG_SHEETS.has(body.changeLogSheet)) {
        return NextResponse.json(
          { error: "Invalid changeLogSheet" },
          { status: 400 }
        );
      }

      const actor = session.user?.email || session.user?.name || "unknown";
      const timestamp = new Date().toISOString().slice(0, 10);
      const changesByRow = new Map<number, string[]>();

      for (const item of updates) {
        if (typeof item.rowNum === "number" && item.rowNum > 0) {
          const displayRow = item.displayRowNum ?? item.rowNum;
          const entry = `Row: ${displayRow} Field: ${item.label || item.range}, updated: ${timestamp} by ${actor}`;
          const existing = changesByRow.get(item.rowNum) ?? [];
          existing.push(entry);
          changesByRow.set(item.rowNum, existing);
        }
      }

      changesByRow.forEach((entries, rowNum) => {
        const logRange = `${body.changeLogSheet}!B${rowNum}`;
        if (isValidRange(logRange)) {
          cellUpdates.push({
            range: logRange,
            value: entries.join(" | "),
          });
        }
      });
    }

    const data = await batchUpdateSheetValues(cellUpdates);
    return NextResponse.json({ data });
  } catch (e) {
    console.error("PATCH /api/roster error:", e);
    return NextResponse.json(
      { error: "Failed to save batch updates" },
      { status: 500 }
    );
  }
}
