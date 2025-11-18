"use client";

import { RequirementStatus } from "@prisma/client";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type {
  RequirementTableRowDraft,
  RequirementTableSelectionState,
} from "@/components/requirements/requirement-table-types";

const STATUS_OPTIONS: Array<{ label: string; value: RequirementStatus }> = [
  { label: "Draft", value: RequirementStatus.DRAFT },
  { label: "In Review", value: RequirementStatus.IN_REVIEW },
  { label: "Approved", value: RequirementStatus.APPROVED },
  { label: "Archived", value: RequirementStatus.ARCHIVED },
];

export type BuildRequirementColumnsOptions = {
  selectionState: RequirementTableSelectionState;
  onToggleSelection: (rowId: string, selected: boolean) => void;
  onToggleAllSelection: (selected: boolean, rowIds: string[]) => void;
  onChangeRow: (rowId: string, patch: Partial<RequirementTableRowDraft>) => void;
  onDeleteRow: (rowId: string) => void;
  onCopyRowId?: (rowId: string) => void;
};

export function buildRequirementColumns({
  selectionState,
  onToggleSelection,
  onToggleAllSelection,
  onChangeRow,
  onDeleteRow,
  onCopyRowId,
}: BuildRequirementColumnsOptions): ColumnDef<RequirementTableRowDraft>[] {
  return [
    {
      id: "select",
      header: ({ table }) => {
        const rowIds = table.getRowModel().rows.map((row) => row.original.rowId);
        const selectedCount = rowIds.filter((rowId) => selectionState[rowId]).length;
        const checkboxState =
          rowIds.length === 0
            ? false
            : selectedCount === rowIds.length
              ? true
              : selectedCount > 0
                ? "indeterminate"
                : false;

        return (
          <Checkbox
            aria-label="Select all"
            checked={checkboxState}
            onCheckedChange={(value) => {
              const next = Boolean(value);
              onToggleAllSelection(next, rowIds);
            }}
          />
        );
      },
      cell: ({ row }) => {
        const rowId = row.original.rowId;
        const isSelected = Boolean(selectionState[rowId]);
        return (
          <Checkbox
            aria-label="Select row"
            checked={isSelected}
            onCheckedChange={(value) => {
              const next = Boolean(value);
              onToggleSelection(rowId, next);
            }}
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
      size: 32,
      maxSize: 32,
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-2 text-left font-semibold"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-2 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const rowId = row.original.rowId;
        return (
          <input
            value={row.original.title}
            placeholder="Requirement title"
            onChange={(event) => onChangeRow(rowId, { title: event.target.value })}
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            contentEditable={false}
            className="h-8 w-full border-0 bg-transparent px-0 text-sm text-foreground outline-none transition focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent"
            data-requirement-row-id={rowId}
            data-requirement-column-id="title"
          />
        );
      },
      meta: { columnName: "Title" },
    },
    {
      accessorKey: "summary",
      header: "Summary",
      cell: ({ row }) => {
        const rowId = row.original.rowId;
        return (
          <input
            value={row.original.summary}
            placeholder="Key summary"
            onChange={(event) => onChangeRow(rowId, { summary: event.target.value })}
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            contentEditable={false}
            className="h-8 w-full border-0 bg-transparent px-0 text-sm text-foreground outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent"
            data-requirement-row-id={rowId}
            data-requirement-column-id="summary"
          />
        );
      },
      meta: { columnName: "Summary" },
    },
    {
      accessorKey: "owner",
      header: "Owner",
      cell: ({ row }) => {
        const rowId = row.original.rowId;
        return (
          <input
            value={row.original.owner}
            placeholder="Owner"
            onChange={(event) => onChangeRow(rowId, { owner: event.target.value })}
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            contentEditable={false}
            className="h-8 w-full border-0 bg-transparent px-0 text-sm text-foreground outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent"
            data-requirement-row-id={rowId}
            data-requirement-column-id="owner"
          />
        );
      },
      meta: { columnName: "Owner" },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const rowId = row.original.rowId;
        return (
          <Select
            value={row.original.status}
            onValueChange={(value: RequirementStatus) => {
              onChangeRow(rowId, { status: value });
            }}
          >
            <SelectTrigger
              contentEditable={false}
              onPointerDown={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
              className="h-8 w-[140px] border-0 bg-transparent px-2 text-sm text-foreground outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent"
              data-requirement-row-id={rowId}
              data-requirement-column-id="status"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      },
      meta: { columnName: "Status" },
    },
    {
      id: "actions",
      enableHiding: false,
      header: "",
      cell: ({ row }) => {
        const rowId = row.original.rowId;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Row actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    if (onCopyRowId) {
                      onCopyRowId(rowId);
                    } else if (navigator.clipboard) {
                      await navigator.clipboard.writeText(rowId);
                    }
                  } catch (error) {
                    console.error("Failed to copy row id", error);
                  }
                }}
              >
                Copy row ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDeleteRow(rowId)} className="text-destructive">
                Remove row
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
