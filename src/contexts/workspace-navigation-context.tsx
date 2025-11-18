"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type {
  WorkspaceBreadcrumb,
  WorkspaceNavigatorProps,
} from "@/components/workspace/workspace-navigator";

type WorkspaceNavigationState = {
  breadcrumbs: WorkspaceBreadcrumb[];
  onNavigateBack?: WorkspaceNavigatorProps["onNavigateBack"];
  onNavigateForward?: WorkspaceNavigatorProps["onNavigateForward"];
  onOpenCurrentInNewTab?: WorkspaceNavigatorProps["onOpenCurrentInNewTab"];
  currentTitleEditor?: WorkspaceNavigatorProps["currentTitleEditor"];
  rightActions?: WorkspaceNavigatorProps["rightActions"];
};

type WorkspaceNavigationContextValue = {
  navigationState: WorkspaceNavigationState;
  setNavigationState: (state: WorkspaceNavigationState) => void;
};

const WorkspaceNavigationContext = createContext<WorkspaceNavigationContextValue | null>(null);

const DEFAULT_STATE: WorkspaceNavigationState = {
  breadcrumbs: [],
};

export function WorkspaceNavigationProvider({ children }: { children: ReactNode }) {
  const [navigationState, setNavigationState] = useState<WorkspaceNavigationState>(DEFAULT_STATE);

  const value = useMemo(
    () => ({
      navigationState,
      setNavigationState,
    }),
    [navigationState]
  );

  return (
    <WorkspaceNavigationContext.Provider value={value}>
      {children}
    </WorkspaceNavigationContext.Provider>
  );
}

export function useWorkspaceNavigation(): WorkspaceNavigationContextValue {
  const context = useContext(WorkspaceNavigationContext);
  if (!context) {
    throw new Error("useWorkspaceNavigation must be used within a WorkspaceNavigationProvider");
  }
  return context;
}
