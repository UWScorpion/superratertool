import { redirect } from "next/navigation";
import { auth } from "@/app/auth";
import { getActiveProjectRows } from "@/app/lib/sheets/repository";
import { SheetRow } from "@/app/lib/sheets/schemas";
import ActiveProjectsClient from "./ActiveProjectsClient";

export const dynamic = "force-dynamic";

export default async function ActiveProjectsPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  let initialRows: SheetRow[] = [];
  let initialError: string | null = null;

  try {
    initialRows = await getActiveProjectRows();
  } catch (e) {
    console.error("Failed to load active project rows:", e);
    initialError = "Failed to load active project data from Google Sheets.";
  }

  return (
    <ActiveProjectsClient
      initialRows={initialRows}
      initialError={initialError}
    />
  );
}
