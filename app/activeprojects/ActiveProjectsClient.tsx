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
  QTYPE_CONFIG,
  Topprojectfilter,
  WORKFLOWFILTER_CONFIG,
} from "@/app/common/constants";
import { getOptions } from "@/app/common/utils";
import {
  ACTIVE_PROJECT_FIELDS,
  ACTIVE_PROJECT_SHEET_RANGE,
  buildCsvRows,
  parseActiveProjectRows,
  SheetRow,
} from "@/app/lib/sheets/schemas";
import {
  batchUpdateSheetCells,
  CellEditPayload,
  fetchSheetRange,
} from "@/app/lib/rosterApi";

const PAGE_SIZE = 10;

interface ActiveProjectsClientProps {
  initialRows: SheetRow[];
  initialError?: string | null;
}

const ActiveProjectsClient = ({
  initialRows,
  initialError,
}: ActiveProjectsClientProps) => {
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
  const [filter, setFilter] = useState<Topprojectfilter>({
    baseproject: "",
    workflow: "",
    qtype: "",
  });

  const filteredRows = useMemo(() => {
    return rows
      .filter((r) =>
        (r.values.project || "").startsWith(filter.baseproject)
      )
      .filter((r) => (r.values.workflow || "").startsWith(filter.workflow))
      .filter((r) => (r.values.qType || "").startsWith(filter.qtype));
  }, [rows, filter]);

  const topprojectfilterconfig = useMemo(
    () => [
      {
        ...PROJECT_TAB_CONFIG[0],
        options: getOptions(filteredRows.map((r) => r.values.project || "")),
      },
      {
        ...WORKFLOWFILTER_CONFIG,
        options: getOptions(filteredRows.map((r) => r.values.workflow || "")),
      },
      {
        ...QTYPE_CONFIG,
        options: getOptions(filteredRows.map((r) => r.values.qType || "")),
      },
    ],
    [filteredRows]
  );

  const pageRows = useMemo(
    () => filteredRows.slice(offset, offset + PAGE_SIZE),
    [filteredRows, offset]
  );

  const csvData = useMemo(
    () => buildCsvRows(filteredRows, selectedRowNums, ACTIVE_PROJECT_FIELDS),
    [filteredRows, selectedRowNums]
  );

  const refreshRows = async () => {
    try {
      const raw = await fetchSheetRange(ACTIVE_PROJECT_SHEET_RANGE);
      setRows(parseActiveProjectRows(raw));
    } catch (e) {
      setStatus({
        type: "error",
        message:
          e instanceof Error
            ? e.message
            : "Failed to refresh active project data.",
      });
    }
  };

  const updateFilter = (patch: Partial<Topprojectfilter>) => {
    setClearfilter(false);
    setOffset(0);
    setFilter((prev) => ({ ...prev, ...patch }));
  };

  const handleClearFilter = () => {
    setClearfilter(true);
    setOffset(0);
    setFilter({ baseproject: "", workflow: "", qtype: "" });
  };

  const handleCellChange = ({ row, field, value }: CellChangeEvent) => {
    const range = `Sheet2!${field.columnNum}${row.sheetRowNum}`;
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
          changeLogSheet: "ProjectChange",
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
            e instanceof Error
              ? e.message
              : "Failed to save active project changes.",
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
              Active Projects
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track evaluation workflows, question types, review throughput, and
              handling times.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span>{filteredRows.length.toLocaleString()} projects</span>
          </div>
        </div>

        <StatusBanner status={status} onDismiss={() => setStatus(null)} />

        <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Topbatchfilter
              onBaseProjectChange={(baseProject: string) =>
                updateFilter({ baseproject: baseProject.slice(0, 4) })
              }
              onProjectChange={() => {}}
              onWorkFlowChange={(workflow: string) =>
                updateFilter({ workflow: workflow.slice(0, 8) })
              }
              onQTypeChange={(qtype: string) =>
                updateFilter({ qtype: qtype.slice(0, 8) })
              }
              activeProjectFilter={true}
              topprojectfilterconfig={topprojectfilterconfig}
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
                  filename="ActiveProjectData"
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
              title="Active Project"
              description="Add a new active project entry."
              fields={ACTIVE_PROJECT_FIELDS}
              appendRange="Sheet2!B:B"
              idColumnOffset={1}
              columnIndexSubtract={1}
              nextIdValue={rows.length + 5}
              activeProject={true}
              onRowAdded={refreshRows}
              onStatus={setStatus}
            />
          </div>

          <EditableTable
            rows={pageRows}
            fields={ACTIVE_PROJECT_FIELDS}
            selectedRowNums={selectedRowNums}
            editingRowNums={editingRowNums}
            activeProject={true}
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
              projects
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

export default ActiveProjectsClient;
