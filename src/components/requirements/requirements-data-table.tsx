"use client";

/* eslint-disable react-hooks/incompatible-library */

import * as React from "react";
import {
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  VisibilityState,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { buildRequirementColumns } from "@/components/requirements/build-requirement-columns";
import type {
  RequirementTableRowDraft,
  RequirementTableSelectionState,
} from "@/components/requirements/requirement-table-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RequirementsDataTableProps = {
  rows: RequirementTableRowDraft[];
  selectedRowIds: RequirementTableSelectionState;
  onSelectionChange: (nextSelection: RequirementTableSelectionState) => void;
  onAddRow: () => void;
  onChangeRow: (rowId: string, patch: Partial<RequirementTableRowDraft>) => void;
  onDeleteRow: (rowId: string) => void;
  onBulkDeleteRows: (rowIds: string[]) => void;
  onCopyRowId?: (rowId: string) => void;
  onSave: () => void;
  hasUnsavedChanges: boolean;
  isSaving?: boolean;
  canAddRow?: boolean;
  filterPlaceholder?: string;
  isBusy?: boolean;
};

export function RequirementsDataTable({
  rows,
  selectedRowIds,
  onSelectionChange,
  onAddRow,
  onChangeRow,
  onDeleteRow,
  onBulkDeleteRows,
  onCopyRowId,
  onSave,
  hasUnsavedChanges,
  isSaving = false,
  canAddRow = true,
  filterPlaceholder = "Filter titles...",
  isBusy = false,
}: RequirementsDataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});

  const handleToggleRowSelection = React.useCallback(
    (rowId: string, selected: boolean) => {
      const nextSelection = selected
        ? { ...selectedRowIds, [rowId]: true }
        : Object.keys(selectedRowIds).reduce<RequirementTableSelectionState>((acc, key) => {
            if (key !== rowId && selectedRowIds[key]) {
              acc[key] = true;
            }
            return acc;
          }, {});
      onSelectionChange(nextSelection);
    },
    [selectedRowIds, onSelectionChange]
  );

  const handleToggleAllSelection = React.useCallback(
    (selected: boolean, rowIds: string[]) => {
      if (selected) {
        const nextSelection = rowIds.reduce<RequirementTableSelectionState>((acc, rowId) => {
          acc[rowId] = true;
          return acc;
        }, {});
        onSelectionChange(nextSelection);
      } else {
        onSelectionChange({});
      }
    },
    [onSelectionChange]
  );

  const columns = React.useMemo(
    () =>
      buildRequirementColumns({
        selectionState: selectedRowIds,
        onToggleSelection: handleToggleRowSelection,
        onToggleAllSelection: handleToggleAllSelection,
        onChangeRow,
        onDeleteRow,
        onCopyRowId,
      }),
    [
      selectedRowIds,
      handleToggleRowSelection,
      handleToggleAllSelection,
      onChangeRow,
      onDeleteRow,
      onCopyRowId,
    ]
  );

  const selectedRowIdsList = React.useMemo(
    () => Object.keys(selectedRowIds).filter((rowId) => selectedRowIds[rowId]),
    [selectedRowIds]
  );
  const hasSelectedRows = selectedRowIdsList.length > 0;
  const disableAddRow = isBusy || !canAddRow;
  const disableSave = isBusy || !hasUnsavedChanges;
  const saveLabel = isSaving ? "Saving…" : "Save changes";

  const [activeCell, setActiveCell] = React.useState<{ rowId: string; columnId: string } | null>(
    null
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection: selectedRowIds,
    },
    initialState: {
      pagination: {
        pageSize: 5,
      },
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableRowSelection: true,
    getRowId: (row) => row.rowId,
  });

  const titleColumn = table.getColumn("title");
  const toggleableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide());

  React.useEffect(() => {
    if (!activeCell) {
      return;
    }
    const { rowId, columnId } = activeCell;
    const selector = `[data-requirement-row-id="${rowId}"][data-requirement-column-id="${columnId}"]`;
    const element = document.querySelector<HTMLElement>(selector);

    if (!element || document.activeElement === element) {
      return;
    }

    element.focus({ preventScroll: true });

    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      const length = element.value.length;
      element.setSelectionRange(length, length);
    }
  }, [rows, activeCell]);

  return (
    <div
      className="w-full space-y-4"
      onFocusCapture={(event) => {
        const target = event.target as HTMLElement | null;
        const rowId = target?.getAttribute("data-requirement-row-id");
        const columnId = target?.getAttribute("data-requirement-column-id");
        if (rowId && columnId) {
          setActiveCell({ rowId, columnId });
        }
      }}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget as HTMLElement | null;
        if (!nextTarget) {
          setActiveCell(null);
          return;
        }
        const rowId = nextTarget.getAttribute("data-requirement-row-id");
        const columnId = nextTarget.getAttribute("data-requirement-column-id");
        if (!rowId || !columnId) {
          setActiveCell(null);
        }
      }}
    >
      <div className="space-y-1" />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder={filterPlaceholder}
          value={(titleColumn?.getFilterValue() as string) ?? ""}
          onChange={(event) => titleColumn?.setFilterValue(event.target.value)}
          className="h-9 w-full sm:w-72"
        />
        <div className="flex items-center gap-2">
          {toggleableColumns.length ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9">
                  Columns
                  <span className="ml-2 opacity-60">▾</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                {toggleableColumns.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
                  >
                    {column.columnDef.meta?.columnName ?? column.id}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
        ) : null}
          <Button
            type="button"
            size="sm"
            variant="default"
            onClick={onSave}
            disabled={disableSave}
          >
            {saveLabel}
          </Button>
          {hasSelectedRows ? (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => onBulkDeleteRows(selectedRowIdsList)}
              disabled={isBusy}
            >
              Delete selected ({selectedRowIdsList.length})
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={onAddRow}
            disabled={disableAddRow}
          >
            <Plus className="mr-1 h-4 w-4" /> Add row
          </Button>
        </div>
      </div>

      <div className="rounded-md">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-selected={selectedRowIds[row.original.rowId]}
                  data-row-id={row.original.rowId}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  No requirements yet. Add your first row.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground">
            {hasSelectedRows
              ? `${selectedRowIdsList.length} of ${table.getFilteredRowModel().rows.length} row(s) selected`
              : `${table.getFilteredRowModel().rows.length} row(s)`}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
