"use client";

import { AppShell } from "@/components/workspace/app-shell";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { WorkspaceNavigationProvider } from "@/contexts/workspace-navigation-context";

export function WorkspaceClientLayout({ children }: { children: React.ReactNode }) {
  const { tabs, activeTabId, handleTabChange, openNewTab, closeTab } = useWorkspaceTabs();

  return (
    <WorkspaceNavigationProvider>
      <AppShell
        tabs={tabs}
        activeTabId={activeTabId}
        onTabChange={handleTabChange}
        onAddTab={openNewTab}
        onCloseTab={closeTab}
      >
        {children}
      </AppShell>
    </WorkspaceNavigationProvider>
  );
}
