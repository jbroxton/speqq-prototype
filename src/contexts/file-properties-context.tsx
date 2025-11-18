"use client";

import { createContext, useContext, type ReactNode } from "react";

export type FileOwnerOption = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
};

export type FilePropertiesContextValue = {
  status: string;
  priority: string;
  lead: string;
  dueDate: string;
  team: string;
  version: string;
  description: string;
  statusNote: string;
  workspaceId?: string | null;
  ownerOptions: FileOwnerOption[];
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onLeadChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
  onTeamChange: (value: string) => void;
  onVersionChange?: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onStatusNoteChange: (value: string) => void;
};

const FilePropertiesContext = createContext<FilePropertiesContextValue | null>(null);

export function FilePropertiesProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: FilePropertiesContextValue;
}) {
  return <FilePropertiesContext.Provider value={value}>{children}</FilePropertiesContext.Provider>;
}

export function useFileProperties(): FilePropertiesContextValue {
  const context = useContext(FilePropertiesContext);
  if (!context) {
    throw new Error("useFileProperties must be used within FilePropertiesProvider");
  }
  return context;
}
