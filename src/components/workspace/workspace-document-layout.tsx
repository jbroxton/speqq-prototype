"use client";

import { useState, type ReactNode, type CSSProperties } from "react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import {
  WorkspaceNavigationProvider,
  useWorkspaceNavigation,
} from "@/contexts/workspace-navigation-context";
import { AppSidebar } from "@/components/workspace/app-sidebar";
import type { TeamSpace } from "@/components/workspace/sidebar/team-selector";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { WorkspaceTabs, WORKSPACE_TAB_HEIGHT } from "@/components/workspace/workspace-tabs";
import { WorkspaceNavigator } from "@/components/workspace/workspace-navigator";
import { RequirementPageWrapper } from "@/components/workspace/requirement-page-wrapper";
import { Separator } from "@/components/ui/separator";

const teamSpaces: TeamSpace[] = [
  {
    value: "consumer",
    label: "Consumer Platform",
    items: [
      { name: "Overview", href: "#" },
      { name: "PRDs", href: "#" },
      { name: "Roadmap", href: "#" },
      { name: "Team Docs", href: "#" },
    ],
  },
  {
    value: "recommendations",
    label: "Recommendations",
    items: [
      { name: "Overview", href: "#" },
      { name: "North Star", href: "#" },
      { name: "Experiments", href: "#" },
      { name: "Models", href: "#" },
    ],
  },
  {
    value: "creator",
    label: "Creator Tools",
    items: [
      { name: "Overview", href: "#" },
      { name: "PRDs", href: "#" },
      { name: "Launch Calendar", href: "#" },
      { name: "Feedback", href: "#" },
    ],
  },
];

type WorkspaceDocumentLayoutProps = {
  children: ReactNode;
  wrapWithRequirement?: boolean;
  propertiesBar?: ReactNode;
};

export function WorkspaceDocumentLayout({
  children,
  wrapWithRequirement = false,
  propertiesBar,
}: WorkspaceDocumentLayoutProps) {
  return (
    <WorkspaceNavigationProvider>
      <WorkspaceDocumentLayoutContent
        wrapWithRequirement={wrapWithRequirement}
        propertiesBar={propertiesBar}
      >
        {children}
      </WorkspaceDocumentLayoutContent>
    </WorkspaceNavigationProvider>
  );
}

function WorkspaceDocumentLayoutContent({
  children,
  wrapWithRequirement,
  propertiesBar,
}: WorkspaceDocumentLayoutProps) {
  const { tabs, activeTabId, handleTabChange, openNewTab, closeTab } = useWorkspaceTabs();
  const { navigationState } = useWorkspaceNavigation();
  const defaultTeam = teamSpaces[0]?.value ?? "";
  const [selectedTeam, setSelectedTeam] = useState(defaultTeam);

  const content = (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background" data-slot="sidebar-wrapper">
        <AppSidebar
          teamSpaces={teamSpaces}
          selectedTeam={selectedTeam}
          onTeamChange={setSelectedTeam}
        />
        <SidebarInset className="flex flex-1 min-h-0 flex-col">
          <div className="sticky top-0 z-30 flex flex-col bg-card">
            <WorkspaceTabs
              tabs={tabs}
              activeTabId={activeTabId}
              onTabChange={handleTabChange}
              onAddTab={openNewTab}
              onCloseTab={closeTab}
              className="bg-card"
              style={{ "--workspace-tabs-height": `${WORKSPACE_TAB_HEIGHT}px` } as CSSProperties}
            />
            <Separator className="bg-border/60" />
            <WorkspaceNavigator
              breadcrumbs={navigationState.breadcrumbs}
              onNavigateBack={navigationState.onNavigateBack}
              onNavigateForward={navigationState.onNavigateForward}
              onOpenCurrentInNewTab={navigationState.onOpenCurrentInNewTab}
              currentTitleEditor={navigationState.currentTitleEditor}
              rightActions={navigationState.rightActions}
            />
            <Separator className="bg-border/60" />
            {propertiesBar ? (
              <>
                {propertiesBar}
                <Separator className="bg-border/60" />
              </>
            ) : null}
          </div>
          <div className="flex flex-1 min-h-0 flex-col bg-background">{children}</div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );

  if (wrapWithRequirement) {
    return <RequirementPageWrapper>{content}</RequirementPageWrapper>;
  }

  return content;
}
