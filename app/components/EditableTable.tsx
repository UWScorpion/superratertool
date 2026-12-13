"use client";

import React, { ChangeEvent } from "react";
import { Inbox } from "lucide-react";
import { Cell } from "@/app/common/constants";
import { FieldSchema, SheetRow } from "@/app/lib/sheets/schemas";
import TableEntry from "./TableEntry";

export interface CellChangeEvent {
  row: SheetRow;
  field: FieldSchema;
  value: string;
}

interface EditableTableProps {
  rows: SheetRow[];
  fields: FieldSchema[];
  selectedRowNums: Set<number>;
  editingRowNums: Set<number>;
  activeProject?: boolean;
  onSelectionChange: (nextSelected: Set<number>) => void;
  onCellChange: (event: CellChangeEvent) => void;
}

const EditableTable = ({
  rows,
  fields,
  selectedRowNums,
  editingRowNums,
  activeProject = false,
  onSelectionChange,
  onCellChange,
}: EditableTableProps) => {
  const pageRowNums = rows.map((r) => r.rowNum);
  const allPageSelected =
    pageRowNums.length > 0 && pageRowNums.every((n) => selectedRowNums.has(n));

  const handleRowCheck = (e: ChangeEvent<HTMLInputElement>, rowNum: number) => {
    const next = new Set(selectedRowNums);
    if (e.target.checked) {
      next.add(rowNum);
    } else {
      next.delete(rowNum);
    }
    onSelectionChange(next);
  };

  const handleSelectAllPage = (e: ChangeEvent<HTMLInputElement>) => {
    const next = new Set(selectedRowNums);
    if (e.target.checked) {
      pageRowNums.forEach((n) => next.add(n));
    } else {
      pageRowNums.forEach((n) => next.delete(n));
    }
    onSelectionChange(next);
  };

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Inbox className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-900">
          No matching records
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Try adjusting or clearing your active filters.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <th className="sticky left-0 z-10 whitespace-nowrap bg-slate-50/95 px-4 py-3.5 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  aria-label="Select all rows on page"
                  checked={allPageSelected}
                  onChange={handleSelectAllPage}
                />
                <span>#</span>
              </div>
            </th>
            {fields.map((field) => (
              <th
                key={field.key}
                className="whitespace-nowrap px-3.5 py-3.5 font-semibold"
              >
                {field.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => {
            const isSelected = selectedRowNums.has(row.rowNum);
            const isEditing = editingRowNums.has(row.rowNum);
            const rowBgClass = isEditing
              ? "bg-blue-50/70"
              : isSelected
              ? "bg-blue-50/40"
              : "bg-white hover:bg-slate-50/80";

            return (
              <tr key={row.id} className={`transition-colors ${rowBgClass}`}>
                <td
                  className={`sticky left-0 z-10 whitespace-nowrap px-4 py-2.5 text-xs font-medium text-slate-500 shadow-[1px_0_0_0_rgba(241,245,249,1)] ${
                    isEditing
                      ? "bg-blue-50"
                      : isSelected
                      ? "bg-blue-50/70"
                      : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      aria-label={`Select row ${row.displayRowNum}`}
                      checked={isSelected}
                      onChange={(e) => handleRowCheck(e, row.rowNum)}
                    />
                    <span className="tabular-nums">{row.displayRowNum}</span>
                  </div>
                </td>
                {fields.map((field) => {
                  const cell: Cell = {
                    columnNum: field.columnNum,
                    type: field.type,
                    label: field.label,
                    options: field.options,
                    width: field.width,
                    validation: field.validation,
                    placeHolder: field.placeHolder,
                    disabled: !isEditing,
                    rowNum: row.rowNum,
                    value: row.values[field.key] ?? "",
                  };
                  return (
                    <td key={field.key} className="px-3 py-2 align-middle">
                      <div className="min-w-[160px]">
                        <TableEntry
                          column={cell}
                          rowNumber={row.rowNum}
                          activeproject={activeProject}
                          onInputChange={(vr: { value: string }) =>
                            onCellChange({ row, field, value: vr.value })
                          }
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default EditableTable;
