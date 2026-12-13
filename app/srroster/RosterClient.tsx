"use client";

import { useMemo, useState } from "react";
import { CSVLink } from "react-csv";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FilterX,
  Pencil,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Nav from "@/app/components/Nav";
import Topbatchfilter from "@/app/components/Topbatchfilter";
import EditableTable, { CellChangeEvent } from "@/app/components/EditableTable";
import AddRowDialog from "@/app/components/AddRowDialog";
import StatusBanner from "@/app/components/StatusBanner";
import {
  PROJECT_TAB_CONFIG,
  TOP_FILTER_CONFIG,
  Toprosterfilter,
  USER_TAB_CONFIG,
} from "@/app/common/constants";
import { getOptions } from "@/app/common/utils";
import {
  buildCsvRows,
  parseRosterRows,
  ROSTER_FIELDS,
  ROSTER_SHEET_RANGE,
  SheetRow,
} from "@/app/lib/sheets/schemas";
import {
  batchUpdateSheetCells,
  CellEditPayload,
  fetchSheetRange,
} from "@/app/lib/rosterApi";

const PAGE_SIZE = 10;

interface RosterClientProps {
  initialRows: SheetRow[];
  initialError?: string | null;
}

const RosterClient = ({ initialRows, initialError }: RosterClientProps) => {
  const [rows, setRows] = useState<SheetRow[]>(initialRows);
  const [selectedRowNums, setSelectedRowNums] = useState<Set<number>>(
    () => new Set()
  );
  const [editingRowNums, setEditingRowNums] = useState<Set<number>>(
    () => new Set()
  );
  const [pendingEdits, setPendingEdits] = useState<
    Record<string, CellEditPayload>
  >({});
  const [offset, setOffset] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [clearfilter, setClearfilter] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(initialError ? { type: "error", message: initialError } : null);
  const [filter, setFilter] = useState<Toprosterfilter>({
    baseproject: "",
    project: "",
    productionrole: "",
    superrator: "",
  });

  const filteredRows = useMemo(() => {
    let result = rows;
    if (filter.baseproject) {
      result = result.filter((r) =>
        (r.values.baseProject || "").startsWith(filter.baseproject)
      );
    }
    if (filter.project) {
      result = result.filter(
        (r) => (r.values.project || "") === filter.project
      );
    }
    if (filter.productionrole) {
      result = result.filter(
        (r) => (r.values.productionRole || "") === filter.productionrole
      );
    }
    if (filter.superrator) {
      const names = filter.superrator.split(",").filter(Boolean);
      if (names.length > 0) {
        result = result.filter((r) =>
          names.includes(r.values.superRaterName || "")
        );
      }
    }
    return result;
  }, [rows, filter]);

  const toprosterfilterconfig = useMemo(() => {
    const baseSource = filter.superrator ? rows : filteredRows;
    return [
      {
        ...PROJECT_TAB_CONFIG[0],
        options: getOptions(baseSource.map((r) => r.values.baseProject || "")),
      },
      {
        ...PROJECT_TAB_CONFIG[1],
        options: getOptions(baseSource.map((r) => r.values.project || "")),
      },
      {
        ...USER_TAB_CONFIG[9],
        options: getOptions(
          baseSource.map((r) => r.values.productionRole || "")
        ),
      },
      {
        ...TOP_FILTER_CONFIG,
        options: getOptions(
          baseSource.map((r) => r.values.superRaterName || "")
        ),
      },
    ];
  }, [rows, filteredRows, filter.superrator]);

  const pageRows = useMemo(
    () => filteredRows.slice(offset, offset + PAGE_SIZE),
    [filteredRows, offset]
  );

  const csvData = useMemo(
    () => buildCsvRows(filteredRows, selectedRowNums, ROSTER_FIELDS),
    [filteredRows, selectedRowNums]
  );

  const refreshRows = async () => {
    try {
      const raw = await fetchSheetRange(ROSTER_SHEET_RANGE);
      setRows(parseRosterRows(raw));
    } catch (e) {
      setStatus({
        type: "error",
        message:
          e instanceof Error ? e.message : "Failed to refresh roster data.",
      });
    }
  };

  const updateFilter = (patch: Partial<Toprosterfilter>) => {
    setClearfilter(false);
    setOffset(0);
    setFilter((prev) => ({ ...prev, ...patch }));
  };

  const handleClearFilter = () => {
    setClearfilter(true);
    setOffset(0);
    setFilter({
      baseproject: "",
      project: "",
      productionrole: "",
      superrator: "",
    });
  };

  const handleCellChange = ({ row, field, value }: CellChangeEvent) => {
    const range = `Sheet1!${field.columnNum}${row.sheetRowNum}`;
    setPendingEdits((prev) => ({
      ...prev,
      [range]: {
        range,
        value,
        rowNum: row.rowNum,
        displayRowNum: row.displayRowNum,
        label: field.label,
      },
    }));
    setRows((prev) =>
      prev.map((r) =>
        r.id === row.id
          ? { ...r, values: { ...r.values, [field.key]: value } }
          : r
      )
    );
  };

  const handleEdit = () => {
    setEditingRowNums(new Set(selectedRowNums));
  };

  const handleSave = async () => {
    const updates = Object.values(pendingEdits);
    if (updates.length > 0) {
      setIsSaving(true);
      try {
        await batchUpdateSheetCells({
          updates,
          changeLogSheet: "RosterChange",
        });
        setPendingEdits({});
        setStatus({
          type: "success",
          message: `Saved ${updates.length} change${
            updates.length === 1 ? "" : "s"
          }.`,
        });
      } catch (e) {
        setStatus({
          type: "error",
          message:
            e instanceof Error ? e.message : "Failed to save roster changes.",
        });
        return;
      } finally {
        setIsSaving(false);
      }
    }

    setEditingRowNums(new Set());
    setSelectedRowNums(new Set());
  };

  const handleNav = (delta: number) => {
    const next = offset + delta;
    if (next < 0 || next >= filteredRows.length) return;
    setOffset(next);
  };

  const isEditing = editingRowNums.size > 0;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;
  const rangeStart = filteredRows.length === 0 ? 0 : offset + 1;
  const rangeEnd = Math.min(offset + PAGE_SIZE, filteredRows.length);

  return (
    <div className="min-h-screen bg-slate-50/80">
      <Nav />

      <main className="mx-auto max-w-[1600px] space-y-5 px-6 py-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Super Rater Roster
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Filter, edit, and export super rater profiles and project
              assignments.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{filteredRows.length.toLocaleString()} records</span>
          </div>
        </div>

        <StatusBanner status={status} onDismiss={() => setStatus(null)} />

        <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Topbatchfilter
              onNameChange={(name: string) =>
                name ? updateFilter({ superrator: name }) : undefined
              }
              onBaseProjectChange={(baseProject: string) =>
                updateFilter({ baseproject: baseProject.slice(0, 4) })
              }
              onProjectChange={(project: string) => updateFilter({ project })}
              onProductionRoleChange={(productionrole: string) =>
                updateFilter({ productionrole })
              }
              toprosterfilterconfig={toprosterfilterconfig}
              clearfilter={clearfilter}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearFilter}
              className="gap-1.5 text-slate-600 hover:text-slate-900"
            >
              <FilterX className="h-4 w-4" />
              <span>Clear Filters</span>
            </Button>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/60 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleEdit}
                disabled={selectedRowNums.size === 0 || isSaving}
                className="gap-1.5 bg-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={!isEditing || isSaving}
                className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSaving ? "Saving..." : "Save"}</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={selectedRowNums.size === 0}
                className="bg-white"
              >
                <CSVLink
                  filename="RosterData"
                  data={csvData}
                  className="inline-flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </CSVLink>
              </Button>

              {selectedRowNums.size > 0 && (
                <span className="ml-1 inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {selectedRowNums.size} selected
                </span>
              )}
            </div>

            <AddRowDialog
              title="Roster"
              description="Add a new entry to the super rater roster."
              fields={ROSTER_FIELDS}
              appendRange="Sheet1!B:B"
              idColumnOffset={0}
              columnIndexSubtract={2}
              nextIdValue={rows.length + 3}
              onRowAdded={refreshRows}
              onStatus={setStatus}
            />
          </div>

          <EditableTable
            rows={pageRows}
            fields={ROSTER_FIELDS}
            selectedRowNums={selectedRowNums}
            editingRowNums={editingRowNums}
            onSelectionChange={setSelectedRowNums}
            onCellChange={handleCellChange}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-600">
            <div>
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {rangeStart}–{rangeEnd}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900">
                {filteredRows.length.toLocaleString()}
              </span>{" "}
              records
            </div>
            <div className="flex items-center gap-2">
              <span className="mr-2 text-xs text-slate-500">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 bg-white"
                onClick={() => handleNav(-PAGE_SIZE)}
                disabled={offset === 0}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 bg-white"
                onClick={() => handleNav(PAGE_SIZE)}
                disabled={offset + PAGE_SIZE >= filteredRows.length}
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default RosterClient;
