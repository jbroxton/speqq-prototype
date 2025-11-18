"use client";

import type { CSSProperties } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { WORKSPACE_TAB_HEIGHT, WorkspaceTabs, type WorkspaceTab } from "@/components/workspace/workspace-tabs";
import { WorkspaceNavigator } from "@/components/workspace/workspace-navigator";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";

import { AppSidebar } from "./app-sidebar";
import type { TeamSpace } from "./sidebar/team-selector";

type AppShellProps = {
  tabs: WorkspaceTab[];
  activeTabId: string;
  onTabChange: (tabId: string) => void;
  onAddTab: () => void;
  onCloseTab: (tabId: string) => void;
  teamSpaces?: TeamSpace[];
  selectedTeam?: string;
  onTeamChange?: (value: string) => void;
  children: React.ReactNode;
};

export function AppShell({
  tabs,
  activeTabId,
  onTabChange,
  onAddTab,
  onCloseTab,
  teamSpaces,
  selectedTeam,
  onTeamChange,
  children,
}: AppShellProps) {
  const { navigationState } = useWorkspaceNavigation();

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <AppSidebar
          teamSpaces={teamSpaces}
          selectedTeam={selectedTeam}
          onTeamChange={onTeamChange}
        />
        <SidebarInset className="flex flex-1 min-h-0 flex-col">
          <div className="sticky top-0 z-30 flex flex-col bg-card">
            <WorkspaceTabs
              tabs={tabs}
              activeTabId={activeTabId}
              onTabChange={onTabChange}
              onAddTab={onAddTab}
              onCloseTab={onCloseTab}
              className="bg-card"
              style={{ "--workspace-tabs-height": `${WORKSPACE_TAB_HEIGHT}px` } as CSSProperties}
            />
            <Separator className="bg-border/60" />
            <WorkspaceNavigator
              breadcrumbs={navigationState.breadcrumbs}
              onNavigateBack={navigationState.onNavigateBack}
              onNavigateForward={navigationState.onNavigateForward}
              onOpenCurrentInNewTab={navigationState.onOpenCurrentInNewTab}
            />
            <Separator className="bg-border/60" />
          </div>
          <div className="flex flex-1 min-h-0 flex-col bg-background">{children}</div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
