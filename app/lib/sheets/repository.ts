import { getSheetValues } from "./client";
import {
  ACTIVE_PROJECT_SHEET_RANGE,
  parseActiveProjectRows,
  parseRosterRows,
  ROSTER_SHEET_RANGE,
  SheetRow,
} from "./schemas";

export async function getRosterRows(): Promise<SheetRow[]> {
  const data = await getSheetValues(ROSTER_SHEET_RANGE);
  const values = (data.values as string[][] | undefined) ?? [];
  return parseRosterRows(values);
}

export async function getActiveProjectRows(): Promise<SheetRow[]> {
  const data = await getSheetValues(ACTIVE_PROJECT_SHEET_RANGE);
  const values = (data.values as string[][] | undefined) ?? [];
  return parseActiveProjectRows(values);
}
