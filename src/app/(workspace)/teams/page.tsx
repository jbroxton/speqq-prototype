"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Users } from "lucide-react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID } from "@/components/workspace/workspace-tabs";
import { FileListSection } from "@/components/workspace/file-list-section";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ResourceTable, type ResourceTableColumn } from "@/components/workspace/resource-table";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { cn } from "@/lib/utils";

const WORKSPACE_ID = "workspace-consumer-platform";
const TEAMS_TAB_ID = "teams-tab";

type TeamRow = {
  teamId: string;
  teamName: string;
  teamDescription: string | null;
  membersCount: number;
  ownerName: string;
  ownerAvatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

type TeamApiPayload = {
  teamId: string;
  teamName?: string | null;
  teamDescription?: string | null;
  membersCount?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  owner?: {
    userFirstName: string | null;
    userLastName: string | null;
    userEmail: string;
    userAvatarUrl?: string | null;
  } | null;
};

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("") || "?"
  )
    .slice(0, 2)
    .toUpperCase();
}

export default function TeamsPage() {
  const router = useRouter();
  const { ensureTab, activateTab, openTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);

  useEffect(() => {
    ensureTab(TEAMS_TAB_ID, "Teams", false);
    activateTab(TEAMS_TAB_ID);
  }, [activateTab, ensureTab]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "Teams", navigationMode: "in-page", href: "/teams", tabId: TEAMS_TAB_ID },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
      rightActions: [
        <SpeqqAINavButton key="speqq-ai-nav" pressed={isAiPanelOpen} onClick={() => setIsAiPanelOpen((prev) => !prev)} />,
      ],
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [router, setNavigationState, isAiPanelOpen]);

  const mapTeam = useCallback((team: TeamApiPayload): TeamRow => {
    const ownerName = team.owner
      ? `${team.owner.userFirstName ?? ""} ${team.owner.userLastName ?? ""}`.trim() || team.owner.userEmail
      : "Unassigned";
    return {
      teamId: team.teamId,
      teamName: team.teamName ?? "Untitled team",
      teamDescription: team.teamDescription ?? null,
      membersCount: team.membersCount ?? 0,
      ownerName,
      ownerAvatarUrl: team.owner?.userAvatarUrl ?? null,
      createdAt: team.createdAt ?? new Date().toISOString(),
      updatedAt: team.updatedAt ?? new Date().toISOString(),
    };
  }, []);

  const fetchTeams = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/teams?workspaceId=${WORKSPACE_ID}`);
      if (!response.ok) {
        throw new Error("Failed to load teams");
      }
      const data = await response.json();
      setTeams((data.teams ?? []).map(mapTeam));
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load teams. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [mapTeam]);

  useEffect(() => {
    void fetchTeams();
  }, [fetchTeams]);

  const filteredTeams = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return teams;
    return teams.filter((team) => {
      return (
        team.teamName.toLowerCase().includes(query) ||
        (team.teamDescription ?? "").toLowerCase().includes(query)
      );
    });
  }, [teams, searchValue]);

  const handleCreateTeam = useCallback(() => {
    // Navigate to the new team page
    router.push("/teams/new");
  }, [router]);

  const handleRowClick = useCallback(
    (team: TeamRow) => {
      router.push(`/teams/${team.teamId}`);
    },
    [router]
  );

  const teamColumns: ResourceTableColumn<TeamRow>[] = useMemo(() => {
    return [
      {
        key: "name",
        label: "Name",
        render: (row) => (
          <div className="flex items-center gap-3">
            <ResourceIcon type="team" aria-hidden="true" />
            <span className="font-medium text-foreground">{row.teamName}</span>
          </div>
        ),
      },
      {
        key: "members",
        label: "Members",
        render: (row) => (
          <Badge variant="secondary" className="text-xs font-medium">
            {row.membersCount} {row.membersCount === 1 ? "member" : "members"}
          </Badge>
        ),
      },
      {
        key: "owner",
        label: "Owner",
        render: (row) => (
          <div className="flex items-center gap-2">
            <Avatar size="sm">
              {row.ownerAvatarUrl ? (
                <Image
                  src={row.ownerAvatarUrl}
                  alt={row.ownerName}
                  width={24}
                  height={24}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <AvatarFallback size="sm">{getInitials(row.ownerName)}</AvatarFallback>
              )}
            </Avatar>
            <span className="text-sm text-muted-foreground">{row.ownerName || "Unassigned"}</span>
          </div>
        ),
      },
      {
        key: "created",
        label: "Created",
        render: (row) => (
          <span className="text-sm text-muted-foreground">
            {format(new Date(row.createdAt), "MMM d, yyyy")}
          </span>
        ),
      },
    ];
  }, []);

  return (
    <div className={cn("flex flex-1 min-h-0 bg-card", isAiPanelOpen ? "flex-row" : "flex-col")}>
      <FileListSection
        createOptions={[
          {
            label: "Team",
            value: "team",
            resourceType: "team" as const,
          },
        ]}
        onCreate={handleCreateTeam}
        creating={false}
        searchPlaceholder="Search teams..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        showEmptyState={!isLoading && filteredTeams.length === 0}
        emptyState={
          <EmptyState
            icon={Users}
            title="No teams yet"
            description="Start by creating a team to collaborate with your colleagues on PRDs and roadmaps."
            actions={
              <Button size="sm" className="gap-2" onClick={() => void handleCreateTeam()}>
                New team
              </Button>
            }
          />
        }
      >
        <div className="space-y-4">
          {errorMessage ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {errorMessage}
            </div>
          ) : null}

          <ResourceTable
            rows={filteredTeams}
            columns={teamColumns}
            isLoading={isLoading}
            emptyLabel="No teams found."
            onRowClick={handleRowClick}
            getRowId={(row) => row.teamId}
          />
        </div>
      </FileListSection>
      <SpeqqAIPanel open={isAiPanelOpen} />
    </div>
  );
}
