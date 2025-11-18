"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { SidebarInitiatives } from "./sidebar/initiatives";
import { SidebarTeamSelector, type TeamSpace } from "./sidebar/team-selector";
import { SidebarWorkspaceNav } from "./sidebar/workspace-nav";
import { CurrentUserCard } from "./current-user-card";

type AppSidebarProps = {
  teamSpaces?: TeamSpace[];
  selectedTeam?: string;
  onTeamChange?: (value: string) => void;
};

export function AppSidebar({ teamSpaces, selectedTeam, onTeamChange }: AppSidebarProps) {
  return (
    <Sidebar
      collapsible="offcanvas"
      className="bg-[color-mix(in_oklab,var(--background),transparent_80%)] [&>[data-slot=sidebar-gap]]:hidden [&>[data-slot=sidebar-gap]]:w-0 [&>[data-slot=sidebar-gap]]:max-w-0 [&>[data-slot=sidebar-gap]]:p-0 [&_[data-slot=sidebar-rail]]:hidden [&_[data-slot=sidebar-container]]:left-0 md:[&_[data-slot=sidebar-container]]:ml-0"
    >
      <SidebarHeader className="px-4 py-3 text-xl font-semibold tracking-widest font-[family-name:var(--font-dotgothic16)]">speqq.</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarWorkspaceNav />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {teamSpaces && teamSpaces.length > 0 && selectedTeam && onTeamChange && (
          <SidebarGroup>
            <SidebarGroupLabel>Team Spaces</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarTeamSelector
                teamSpaces={teamSpaces}
                selectedTeam={selectedTeam}
                onTeamChange={onTeamChange}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>Initiatives</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarInitiatives />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-4 py-3">
        <CurrentUserCard />
      </SidebarFooter>
    </Sidebar>
  );
}
