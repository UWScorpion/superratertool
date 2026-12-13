export interface CellEditPayload {
  range: string;
  value: string;
  rowNum: number;
  displayRowNum?: number;
  label: string;
}

export interface BatchUpdatePayload {
  updates: CellEditPayload[];
  changeLogSheet?: "RosterChange" | "ProjectChange";
}

export async function fetchSheetRange(range: string): Promise<string[][]> {
  const response = await fetch(`/api/roster?range=${encodeURIComponent(range)}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error || "Failed to fetch sheet data");
  }
  return (json.data?.values as string[][] | undefined) ?? [];
}

export async function appendSheetRow(
  range: string,
  values: (string | number)[]
): Promise<void> {
  const response = await fetch(`/api/roster?range=${encodeURIComponent(range)}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });
  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new Error(json.error || "Failed to add row");
  }
}

export async function updateSheetCell(range: string, value: string): Promise<void> {
  const response = await fetch(`/api/roster?range=${encodeURIComponent(range)}`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(value),
  });
  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new Error(json.error || "Failed to update cell");
  }
}

export async function batchUpdateSheetCells(
  payload: BatchUpdatePayload
): Promise<void> {
  const response = await fetch("/api/roster", {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new Error(json.error || "Failed to save changes");
  }
}
