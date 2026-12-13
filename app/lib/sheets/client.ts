import { google } from "googleapis";

const ALLOWED_RANGE_REGEX =
  /^(Sheet1|Sheet2|Sheet5|RosterChange|ProjectChange)![A-Z]+[0-9]*(:[A-Z]+[0-9]*)?$/;

export function isValidRange(range: string | null | undefined): range is string {
  return Boolean(range && ALLOWED_RANGE_REGEX.test(range));
}

const googleAuth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({
  auth: googleAuth,
  version: "v4",
});

function getSpreadsheetId(): string {
  const id = process.env.GOOGLE_SHEET_ID;
  if (!id) {
    throw new Error("GOOGLE_SHEET_ID environment variable is not set");
  }
  return id;
}

export async function getSheetValues(range: string) {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: getSpreadsheetId(),
    range,
  });
  return response.data;
}

export async function batchGetSheetValues(ranges: string[]) {
  const response = await sheets.spreadsheets.values.batchGet({
    spreadsheetId: getSpreadsheetId(),
    ranges,
  });
  return response.data;
}

export async function appendSheetValues(range: string, values: (string | number)[]) {
  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: getSpreadsheetId(),
    range,
    valueInputOption: "RAW",
    requestBody: {
      values: [values],
    },
  });
  return response.data;
}

export async function updateSheetValue(range: string, value: string) {
  const response = await sheets.spreadsheets.values.update({
    spreadsheetId: getSpreadsheetId(),
    range,
    valueInputOption: "RAW",
    requestBody: {
      values: [[value]],
    },
  });
  return response.data;
}

export interface BatchCellUpdate {
  range: string;
  value: string;
}

export async function batchUpdateSheetValues(updates: BatchCellUpdate[]) {
  const response = await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: getSpreadsheetId(),
    requestBody: {
      valueInputOption: "RAW",
      data: updates.map((u) => ({
        range: u.range,
        values: [[u.value]],
      })),
    },
  });
  return response.data;
}
