"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type ResourceTableColumn<T> = {
  key: string;
  label: string;
  className?: string;
  render: (row: T) => React.ReactNode;
};

export type ResourceTableProps<T> = {
  rows: T[];
  columns: ResourceTableColumn<T>[];
  isLoading?: boolean;
  emptyLabel?: string;
  onRowClick?: (row: T) => void;
  getRowId?: (row: T, index: number) => React.Key;
  wrapperClassName?: string;
};

export function ResourceTable<T>({
  rows,
  columns,
  isLoading,
  emptyLabel = "No results.",
  onRowClick,
  getRowId,
  wrapperClassName,
}: ResourceTableProps<T>) {
  return (
    <div className={cn("w-full", wrapperClassName)}>
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border/60">
            {columns.map((column) => (
              <TableHead key={column.key} className={cn("text-xs uppercase tracking-wide text-muted-foreground", column.className)}>
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-10 text-center text-sm text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          ) : rows.length ? (
            rows.map((row, index) => (
              <TableRow
                key={getRowId ? getRowId(row, index) : index}
                className={cn("border-t border-border/60 first:border-t-0", onRowClick && "cursor-pointer hover:bg-muted/50")}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((column) => (
                  <TableCell key={column.key}>{column.render(row)}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-10 text-center text-sm text-muted-foreground">
                {emptyLabel}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
