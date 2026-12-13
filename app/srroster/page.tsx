import { redirect } from "next/navigation";
import { auth } from "@/app/auth";
import { getRosterRows } from "@/app/lib/sheets/repository";
import { SheetRow } from "@/app/lib/sheets/schemas";
import RosterClient from "./RosterClient";

export const dynamic = "force-dynamic";

export default async function SrrosterPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  let initialRows: SheetRow[] = [];
  let initialError: string | null = null;

  try {
    initialRows = await getRosterRows();
  } catch (e) {
    console.error("Failed to load roster rows:", e);
    initialError = "Failed to load roster data from Google Sheets.";
  }

  return (
    <RosterClient initialRows={initialRows} initialError={initialError} />
  );
}
