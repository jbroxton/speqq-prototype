import type { RequirementStatus } from "@prisma/client";

export type RequirementTableRowRecord = {
  rowId: string;
  tableId: string;
  parentRowId: string | null;
  rowOrder: number;
  title: string;
  summary: string;
  owner: string;
  status: RequirementStatus;
  createdAt: string;
  updatedAt: string;
};

export type RequirementTableRowDraft = {
  rowId: string;
  tableId: string;
  parentRowId: string | null;
  rowOrder: number;
  title: string;
  summary: string;
  owner: string;
  status: RequirementStatus;
};

export type RequirementTableSelectionState = Record<string, boolean>;

export type RequirementTableRowCreateInput = {
  tableId: string;
  parentRowId: string | null;
  title?: string;
  summary?: string;
  owner?: string;
  status?: RequirementStatus;
};

export type RequirementTableRowUpdateInput = {
  rowId: string;
  tableId: string;
  parentRowId?: string | null;
  rowOrder?: number;
  title?: string;
  summary?: string;
  owner?: string;
  status?: RequirementStatus;
};
