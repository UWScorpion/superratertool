"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Cell, ValueRange } from "@/app/common/constants";
import { FieldSchema } from "@/app/lib/sheets/schemas";
import { titleToNumber } from "@/app/common/utils";
import { appendSheetRow } from "@/app/lib/rosterApi";
import TableEntry from "./TableEntry";

interface AddRowDialogProps {
  title: string;
  description: string;
  fields: FieldSchema[];
  appendRange: string;
  idColumnOffset: number;
  columnIndexSubtract: number;
  nextIdValue: number;
  activeProject?: boolean;
  onRowAdded?: () => Promise<void> | void;
  onStatus?: (status: { type: "success" | "error"; message: string }) => void;
}

const AddRowDialog = ({
  title,
  description,
  fields,
  appendRange,
  idColumnOffset,
  columnIndexSubtract,
  nextIdValue,
  activeProject = false,
  onRowAdded,
  onStatus,
}: AddRowDialogProps) => {
  const [open, setOpen] = useState(false);
  const [valuesByCol, setValuesByCol] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (vr: ValueRange) => {
    if (!vr.col) return;
    setValuesByCol((prev) => ({ ...prev, [vr.col!]: vr.value }));
  };

  const handleSave = async () => {
    if (Object.keys(valuesByCol).length === 0) {
      return;
    }

    const rowArray: (string | number)[] = new Array(40).fill("");
    rowArray[idColumnOffset] = nextIdValue;
    Object.entries(valuesByCol).forEach(([col, val]) => {
      const idx = titleToNumber(col) - columnIndexSubtract;
      if (idx >= 0 && idx < rowArray.length) {
        rowArray[idx] = val;
      }
    });

    setIsSubmitting(true);
    try {
      await appendSheetRow(appendRange, rowArray);
      setValuesByCol({});
      setOpen(false);
      onStatus?.({
        type: "success",
        message: `Added new ${title.toLowerCase()} entry.`,
      });
      await onRowAdded?.();
    } catch (e) {
      onStatus?.({
        type: "error",
        message:
          e instanceof Error
            ? e.message
            : `Failed to add ${title.toLowerCase()} entry.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          <span>Add Entry</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] w-11/12 max-w-4xl overflow-hidden bg-white p-0">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-5">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            New {title} Entry
          </DialogTitle>
          <p className="text-sm text-slate-500">{description}</p>
        </DialogHeader>

        <div className="max-h-[62vh] overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
            {fields.map((field) => {
              const cell: Cell = {
                columnNum: field.columnNum,
                type: field.addType ?? field.type,
                label: field.label,
                options: field.options,
                width: field.width,
                validation: field.validation,
                placeHolder: field.placeHolder || `Enter ${field.label}...`,
                disabled: false,
                value: valuesByCol[field.columnNum] ?? "",
              };
              return (
                <div key={field.key} className="space-y-1.5">
                  <Label
                    htmlFor={`${field.columnNum}-0`}
                    className="text-xs font-semibold text-slate-700"
                  >
                    {field.label}
                  </Label>
                  <TableEntry
                    column={cell}
                    rowNumber={0}
                    activeproject={activeProject}
                    onInputChange={handleInputChange}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting || Object.keys(valuesByCol).length === 0}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {isSubmitting ? "Saving..." : "Save Entry"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddRowDialog;
