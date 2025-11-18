"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Route } from "lucide-react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID, ROADMAPS_TAB_ID } from "@/components/workspace/workspace-tabs";
import { FileListSection } from "@/components/workspace/file-list-section";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ResourceTable, type ResourceTableColumn } from "@/components/workspace/resource-table";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { cn } from "@/lib/utils";

const WORKSPACE_ID = "workspace-consumer-platform";

type RoadmapRow = {
  roadmapId: string;
  roadmapName: string;
  roadmapDescription: string | null;
  ownerName: string;
  ownerAvatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

type RoadmapApiPayload = {
  roadmapId: string;
  roadmapName?: string | null;
  roadmapDescription?: string | null;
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

export default function RoadmapsPage() {
  const router = useRouter();
  const { ensureTab, activateTab, openTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const [roadmaps, setRoadmaps] = useState<RoadmapRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [isCreatingRoadmap, setIsCreatingRoadmap] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);

  useEffect(() => {
    ensureTab(ROADMAPS_TAB_ID, "Roadmaps", false);
    activateTab(ROADMAPS_TAB_ID);
  }, [activateTab, ensureTab]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "Roadmaps", navigationMode: "in-page", href: "/roadmaps", tabId: ROADMAPS_TAB_ID },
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

  const mapRoadmap = useCallback((roadmap: RoadmapApiPayload): RoadmapRow => {
    const ownerName = roadmap.owner
      ? `${roadmap.owner.userFirstName ?? ""} ${roadmap.owner.userLastName ?? ""}`.trim() || roadmap.owner.userEmail
      : "Unassigned";
    return {
      roadmapId: roadmap.roadmapId,
      roadmapName: roadmap.roadmapName ?? "Untitled roadmap",
      roadmapDescription: roadmap.roadmapDescription ?? null,
      ownerName,
      ownerAvatarUrl: roadmap.owner?.userAvatarUrl ?? null,
      createdAt: roadmap.createdAt ?? new Date().toISOString(),
      updatedAt: roadmap.updatedAt ?? new Date().toISOString(),
    };
  }, []);

  const fetchRoadmaps = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/roadmaps?workspaceId=${WORKSPACE_ID}`);
      if (!response.ok) {
        throw new Error("Failed to load roadmaps");
      }
      const data = await response.json();
      setRoadmaps((data.roadmaps ?? []).map(mapRoadmap));
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load roadmaps. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [mapRoadmap]);

  useEffect(() => {
    void fetchRoadmaps();
  }, [fetchRoadmaps]);

  const filteredRoadmaps = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return roadmaps;
    return roadmaps.filter((roadmap) => {
      return (
        roadmap.roadmapName.toLowerCase().includes(query) ||
        (roadmap.roadmapDescription ?? "").toLowerCase().includes(query)
      );
    });
  }, [roadmaps, searchValue]);

  const handleCreateRoadmap = useCallback(async () => {
    setIsCreatingRoadmap(true);
    try {
      const response = await fetch("/api/roadmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: WORKSPACE_ID }),
      });

      if (!response.ok) {
        throw new Error("Failed to create roadmap");
      }

      const data = await response.json();
      if (data.roadmap) {
        setRoadmaps((prev) => [mapRoadmap(data.roadmap as RoadmapApiPayload), ...prev]);
      }
    } catch (error) {
      console.error("Unable to create roadmap", error);
      setErrorMessage("Failed to create roadmap. Please try again.");
    } finally {
      setIsCreatingRoadmap(false);
    }
  }, [mapRoadmap]);

  const handleRowClick = useCallback(
    (roadmap: RoadmapRow) => {
      openTab({
        id: `roadmap-${roadmap.roadmapId}`,
        title: roadmap.roadmapName,
        navigate: true,
      });
    },
    [openTab]
  );

  const roadmapColumns: ResourceTableColumn<RoadmapRow>[] = useMemo(() => {
    return [
      {
        key: "name",
        label: "Name",
        render: (row) => (
          <div className="flex items-center gap-3">
            <ResourceIcon type="roadmap" aria-hidden="true" />
            <span className="font-medium text-foreground">{row.roadmapName}</span>
          </div>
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
      {
        key: "updated",
        label: "Updated",
        render: (row) => (
          <span className="text-sm text-muted-foreground">
            {format(new Date(row.updatedAt), "MMM d, yyyy")}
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
            label: "Roadmap",
            value: "roadmap",
            resourceType: "roadmap",
          },
        ]}
        onCreate={() => {
          void handleCreateRoadmap();
        }}
        creating={isCreatingRoadmap}
        searchPlaceholder="Search roadmaps..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        showEmptyState={!isLoading && filteredRoadmaps.length === 0}
        emptyState={
          <EmptyState
            icon={Route}
            title="No roadmaps yet"
            description="Start by creating a roadmap to organize your projects and requirements across quarters."
            actions={
              <Button size="sm" className="gap-2" onClick={() => void handleCreateRoadmap()}>
                New roadmap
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
            rows={filteredRoadmaps}
            columns={roadmapColumns}
            isLoading={isLoading}
            emptyLabel="No roadmaps found."
            onRowClick={handleRowClick}
            getRowId={(row) => row.roadmapId}
          />
        </div>
      </FileListSection>
      <SpeqqAIPanel open={isAiPanelOpen} onClose={() => setIsAiPanelOpen(false)} />
    </div>
  );
}
