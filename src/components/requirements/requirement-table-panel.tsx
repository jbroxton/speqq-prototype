"use client";

import { useCallback, useEffect, useState } from "react";
import { RequirementStatus } from "@prisma/client";

import { RequirementsDataTable } from "@/components/requirements/requirements-data-table";
import type {
  RequirementTableRowDraft,
  RequirementTableRowRecord,
  RequirementTableSelectionState,
} from "@/components/requirements/requirement-table-types";
import { cn } from "@/lib/utils";

const DEFAULT_STATUS = RequirementStatus.DRAFT;

type RequirementTableCreateResponse = {
  table: {
    tableId: string;
  };
};

type RequirementTableRowsResponse = {
  rows: RequirementTableRowRecord[];
};

type RequirementTableRowResponse = {
  row: RequirementTableRowRecord;
};

function toDraftRow(record: RequirementTableRowRecord): RequirementTableRowDraft {
  return {
    rowId: record.rowId,
    tableId: record.tableId,
    parentRowId: record.parentRowId,
    rowOrder: record.rowOrder,
    title: record.title,
    summary: record.summary,
    owner: record.owner,
    status: record.status,
  };
}

function buildRowPayload(row: RequirementTableRowDraft) {
  return {
    title: row.title,
    summary: row.summary,
    owner: row.owner,
    status: row.status,
    parentRowId: row.parentRowId,
    rowOrder: row.rowOrder,
  };
}

type RequirementTablePanelProps = {
  requirementId: string | null;
  className?: string;
};

export function RequirementTablePanel({ requirementId, className }: RequirementTablePanelProps) {
  const [tableId, setTableId] = useState<string | null>(null);
  const [rows, setRows] = useState<RequirementTableRowDraft[]>([]);
  const [selectionState, setSelectionState] =
    useState<RequirementTableSelectionState>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dirtyRowIds, setDirtyRowIds] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const hasTable = Boolean(tableId);

  const loadRows = useCallback(async (activeTableId: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/requirement-tables/${activeTableId}/rows`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load requirement table rows");
      }

      const data = (await response.json()) as RequirementTableRowsResponse;
      const nextRows = (data.rows ?? []).map(toDraftRow);
      setRows(nextRows);
      setDirtyRowIds(new Set());
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load requirements table");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        setIsLoading(true);
        let activeTableId = tableId;

        if (!activeTableId) {
          const response = await fetch("/api/requirement-tables", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ requirementId }),
          });

          if (!response.ok) {
            throw new Error("Failed to create requirement table");
          }

          const data = (await response.json()) as RequirementTableCreateResponse;
          activeTableId = data.table.tableId;
          if (!mounted) return;
          setTableId(activeTableId);
        }

        if (!mounted || !activeTableId) return;
        await loadRows(activeTableId);
      } catch (error) {
        console.error(error);
        if (mounted) {
          setErrorMessage("Unable to initialise requirements table");
          setIsLoading(false);
        }
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, [requirementId, tableId, loadRows]);

  const handleAddRow = useCallback(async () => {
    if (!tableId) return;

    try {
      const response = await fetch(`/api/requirement-tables/${tableId}/rows`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "",
          summary: "",
          owner: "",
          status: DEFAULT_STATUS,
          rowOrder: rows.length,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create requirement row");
      }

      const data = (await response.json()) as RequirementTableRowResponse;
      setRows((current) => [...current, toDraftRow(data.row)]);
      setSelectionState({});
      setErrorMessage(null);
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to add row");
    }
  }, [tableId, rows.length]);

  const handleChangeRow = useCallback((rowId: string, patch: Partial<RequirementTableRowDraft>) => {
    setRows((current) =>
      current.map((row) =>
        row.rowId === rowId
          ? {
              ...row,
              ...patch,
            }
          : row
      )
    );
    setDirtyRowIds((current) => {
      const next = new Set(current);
      next.add(rowId);
      return next;
    });
  }, []);

  const handleDeleteRows = useCallback(
    async (rowIds: string[]) => {
      if (!tableId || rowIds.length === 0) return;

      setRows((current) => current.filter((row) => !rowIds.includes(row.rowId)));
      setSelectionState({});
      setDirtyRowIds((current) => {
        const next = new Set(current);
        rowIds.forEach((rowId) => next.delete(rowId));
        return next;
      });

      try {
        await fetch(`/api/requirement-tables/${tableId}/rows`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ rowIds }),
        });
        setErrorMessage(null);
      } catch (error) {
        console.error(error);
        setErrorMessage("Unable to delete rows");
        loadRows(tableId);
      }
    },
    [loadRows, tableId]
  );

  const handleDeleteRow = useCallback(
    (rowId: string) => {
      void handleDeleteRows([rowId]);
    },
    [handleDeleteRows]
  );

  const hasUnsavedChanges = dirtyRowIds.size > 0;

  const handleSave = useCallback(async () => {
    if (!tableId || dirtyRowIds.size === 0) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const promises: Promise<unknown>[] = [];
      dirtyRowIds.forEach((rowId) => {
        const target = rows.find((row) => row.rowId === rowId);
        if (!target) {
          return;
        }
        promises.push(
          fetch(`/api/requirement-tables/${tableId}/rows`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              rowId,
              ...buildRowPayload(target),
            }),
          })
        );
      });

      await Promise.all(promises);
      setDirtyRowIds(new Set());
      await loadRows(tableId);
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to save changes");
    } finally {
      setIsSaving(false);
    }
  }, [dirtyRowIds, loadRows, rows, tableId]);

  return (
    <section className={cn("flex flex-col", className)}>
      {errorMessage ? (
        <div className="border-b border-destructive/30 bg-destructive/10 px-6 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}

      {isLoading || !hasTable ? (
        <div className="flex h-48 items-center justify-center px-6 py-6 text-sm text-muted-foreground">
          Loading requirements…
        </div>
      ) : (
        <div className="px-6 py-6">
          <RequirementsDataTable
            rows={rows}
            selectedRowIds={selectionState}
            onSelectionChange={setSelectionState}
            onAddRow={handleAddRow}
            onChangeRow={handleChangeRow}
            onDeleteRow={handleDeleteRow}
            onBulkDeleteRows={handleDeleteRows}
            onCopyRowId={(rowId) => navigator.clipboard.writeText(rowId).catch(console.error)}
            onSave={handleSave}
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={isSaving}
            canAddRow={true}
            isBusy={isLoading}
          />
        </div>
      )}
    </section>
  );
}
