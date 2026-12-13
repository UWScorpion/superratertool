import {
  ACTIVEPROJECT_CONFIG,
  ADD_ACTIVEPROJECT_CONFIG,
  Option,
  QuestionType,
  SUPERRATEROW_MAP,
  Validation,
} from "@/app/common/constants";
import { getRowNumber, titleToNumber } from "@/app/common/utils";

export interface FieldSchema {
  key: string;
  label: string;
  columnNum: string;
  type: QuestionType;
  addType?: QuestionType;
  options?: Option[];
  width?: string;
  validation?: Validation;
  placeHolder?: string;
}

export interface SheetRow {
  id: string;
  /** Logical row number used for selection and change history */
  rowNum: number;
  /** Display row number shown in the leftmost column */
  displayRowNum: number;
  /** Actual 1-based Google Sheets row index for PUT/PATCH */
  sheetRowNum: number;
  values: { [key: string]: string };
}

export const ROSTER_SHEET_RANGE = "Sheet1!B2:AG";
export const ACTIVE_PROJECT_SHEET_RANGE = "Sheet2!B7:AS";

export const ROSTER_FIELDS: FieldSchema[] = [
  { key: "superRaterName", ...SUPERRATEROW_MAP.superRaterName },
  { key: "superRaterLDAP", ...SUPERRATEROW_MAP.superRaterLDAP },
  { key: "baseProject", ...SUPERRATEROW_MAP.baseProject },
  { key: "project", ...SUPERRATEROW_MAP.project },
  { key: "currentTask", ...SUPERRATEROW_MAP.currentTask },
  { key: "assignedProject", ...SUPERRATEROW_MAP.assignedProject },
  { key: "pod", ...SUPERRATEROW_MAP.pod },
  { key: "location", ...SUPERRATEROW_MAP.location },
  {
    key: "globalLogicEmail",
    ...SUPERRATEROW_MAP.globalLogicEmail,
    validation: { type: "email", regex: "@globallogic.com" },
  },
  {
    key: "googleEmail",
    ...SUPERRATEROW_MAP.googleEmail,
    validation: { type: "email", regex: "@google.com" },
  },
  { key: "onboardingStatus", ...SUPERRATEROW_MAP.onboardingStatus },
  { key: "highestLevelofEducation", ...SUPERRATEROW_MAP.highestLevelofEducation },
  { key: "allAssociatedRoles", ...SUPERRATEROW_MAP.allAssociatedRoles },
  { key: "productionRole", ...SUPERRATEROW_MAP.productionRole },
  { key: "vendorOnboardedDate", ...SUPERRATEROW_MAP.vendorOnboardedDate },
  { key: "productionReadyDate", ...SUPERRATEROW_MAP.productionReadyDate },
  { key: "estDateofProdStart", ...SUPERRATEROW_MAP.estDateofProdStart },
  { key: "releasedfromOnboarding", ...SUPERRATEROW_MAP.releasedfromOnboarding },
  { key: "majorAreaofStudy", ...SUPERRATEROW_MAP.majorAreaofStudy },
  { key: "technicalLanguageSkills", ...SUPERRATEROW_MAP.technicalLanguageSkills },
  { key: "notes", ...SUPERRATEROW_MAP.notes },
  { key: "prodLead", ...SUPERRATEROW_MAP.prodLead },
  { key: "prodLeadLdap", ...SUPERRATEROW_MAP.prodLeadLdap },
].map((field) => ({
  key: field.key,
  label: field.label || field.key,
  columnNum: field.columnNum,
  type: field.type ?? QuestionType.INPUT,
  options: field.options,
  width: field.width,
  validation: field.validation,
  placeHolder: field.placeHolder,
}));

export const ACTIVE_PROJECT_FIELDS: FieldSchema[] = [
  { key: "bugId", ...ACTIVEPROJECT_CONFIG.bugId },
  { key: "project", ...ACTIVEPROJECT_CONFIG.project },
  {
    key: "workflow",
    ...ACTIVEPROJECT_CONFIG.workflow,
    addType: ADD_ACTIVEPROJECT_CONFIG.workflow.type,
  },
  { key: "tasksubtype", ...ACTIVEPROJECT_CONFIG.tasksubtype },
  { key: "workspace", ...ACTIVEPROJECT_CONFIG.workspace },
  {
    key: "qType",
    ...ACTIVEPROJECT_CONFIG.qType,
    addType: ADD_ACTIVEPROJECT_CONFIG.qType.type,
  },
  { key: "status", ...ACTIVEPROJECT_CONFIG.status },
  { key: "startDate", ...ACTIVEPROJECT_CONFIG.startDate },
  { key: "endDate", ...ACTIVEPROJECT_CONFIG.endDate },
  { key: "reviewCompleted", ...ACTIVEPROJECT_CONFIG.reviewCompleted },
  { key: "averageHandlingTime", ...ACTIVEPROJECT_CONFIG.averageHandlingTime },
].map((field) => ({
  key: field.key,
  label: field.label || field.key,
  columnNum: field.columnNum,
  type: field.type ?? QuestionType.INPUT,
  addType: "addType" in field ? field.addType : undefined,
  options: field.options,
  width: field.width,
  validation: field.validation,
  placeHolder: field.placeHolder,
}));

export function parseRosterRows(rawValues: string[][]): SheetRow[] {
  return rawValues.map((row, index) => {
    const rawIdCell = row[0] || String(index + 1);
    const displayRowNum = getRowNumber(rawIdCell);
    const ldap = row[titleToNumber("D") - 2] || "";
    const values: { [key: string]: string } = {};
    for (const field of ROSTER_FIELDS) {
      values[field.key] = row[titleToNumber(field.columnNum) - 2] ?? "";
    }
    return {
      id: `Roster:${ldap}-${rawIdCell}`,
      rowNum: displayRowNum,
      displayRowNum,
      sheetRowNum: displayRowNum + 1,
      values,
    };
  });
}

export function parseActiveProjectRows(rawValues: string[][]): SheetRow[] {
  return rawValues.map((row, index) => {
    const rawIdCell = row[0] || String(index + 1);
    const displayRowNum = getRowNumber(rawIdCell);
    const bugId = row[titleToNumber("C") - 2] || "";
    const values: { [key: string]: string } = {};
    for (const field of ACTIVE_PROJECT_FIELDS) {
      values[field.key] = row[titleToNumber(field.columnNum) - 2] ?? "";
    }
    return {
      id: `ActiveProject:${bugId}-${rawIdCell}`,
      rowNum: displayRowNum + 6,
      displayRowNum,
      sheetRowNum: displayRowNum + 6,
      values,
    };
  });
}

export function buildCsvRows(
  rows: SheetRow[],
  selectedRowNums: Set<number>,
  fields: FieldSchema[]
): string[][] {
  const selected = rows.filter((r) => selectedRowNums.has(r.rowNum));
  if (selected.length === 0) {
    return [];
  }
  const header = fields.map((f) => f.label);
  const body = selected.map((row) => fields.map((f) => row.values[f.key] || ""));
  return [header, ...body];
}
