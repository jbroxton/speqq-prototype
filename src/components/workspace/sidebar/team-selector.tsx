"use client";

import { useMemo } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

export type TeamSpace = {
  value: string;
  label: string;
  items: { name: string; href: string }[];
};

type SidebarTeamSelectorProps = {
  teamSpaces: TeamSpace[];
  selectedTeam: string;
  onTeamChange: (value: string) => void;
};

export function SidebarTeamSelector({
  teamSpaces,
  selectedTeam,
  onTeamChange,
}: SidebarTeamSelectorProps) {
  const currentTeam = useMemo(
    () => teamSpaces.find((team) => team.value === selectedTeam) ?? teamSpaces[0],
    [selectedTeam, teamSpaces]
  );

  return (
    <div className="space-y-4">
      <Select value={selectedTeam} onValueChange={onTeamChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose team" />
        </SelectTrigger>
        <SelectContent>
          {teamSpaces.map((team) => (
            <SelectItem key={team.value} value={team.value}>
              {team.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <SidebarMenu>
        {currentTeam?.items.map((link) => (
          <SidebarMenuItem key={link.name}>
            <SidebarMenuButton asChild size="sm">
              <a href={link.href}>{link.name}</a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </div>
  );
}
