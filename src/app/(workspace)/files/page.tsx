"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useRequirementActions } from "@/hooks/use-requirement-actions";
import { HOME_TAB_ID, FILES_TAB_ID } from "@/components/workspace/workspace-tabs";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { FileListSection } from "@/components/workspace/file-list-section";
import { ResourceTable, type ResourceTableColumn } from "@/components/workspace/resource-table";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { cn } from "@/lib/utils";

const WORKSPACE_ID = "workspace-consumer-platform";

type RequirementStatusValue = "DRAFT" | "IN_REVIEW" | "APPROVED" | "ARCHIVED";
type RequirementPriorityValue = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

const statusLabel: Record<RequirementStatusValue, string> = {
  DRAFT: "Draft",
  IN_REVIEW: "In Review",
  APPROVED: "Approved",
  ARCHIVED: "Archived",
};

type RequirementRow = {
  requirementId: string;
  requirementTitle: string;
  requirementSummary: string | null;
  requirementStatus: RequirementStatusValue;
  requirementPriority: RequirementPriorityValue | null;
  requirementUpdatedAt: string;
  ownerName: string;
  ownerAvatarUrl: string | null;
};

type RequirementApiPayload = {
  requirementId: string;
  requirementTitle?: string | null;
  requirementSummary?: string | null;
  requirementStatus?: RequirementStatusValue;
  requirementPriority?: RequirementPriorityValue | null;
  requirementUpdatedAt?: string | null;
  owner: {
    userFirstName: string | null;
    userLastName: string | null;
    userEmail: string;
    userAvatarUrl?: string | null;
  } | null;
};

const fileFilters: { label: string; value: string }[] = [
  { label: "Assigned", value: "assigned" },
  { label: "Favorites", value: "favorites" },
];

const fileTypes = [
  { label: "Requirement", value: "requirement", resourceType: "requirement" as const },
  { label: "Roadmap", value: "roadmap", resourceType: "roadmap" as const },
  { label: "Initiative", value: "initiative", resourceType: "initiative" as const },
  { label: "Launch", value: "launch", resourceType: "launch" as const },
];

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

export default function FilesPage() {
  const router = useRouter();
  const { ensureTab, activateTab, openTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();
  const { createRequirement } = useRequirementActions();

  const [selectedFilter, setSelectedFilter] = useState<string>("assigned");
  const [searchValue, setSearchValue] = useState("");
  const [requirements, setRequirements] = useState<RequirementRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCreatingRequirement, setIsCreatingRequirement] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);

  useEffect(() => {
    ensureTab(FILES_TAB_ID, "Files", false);
    activateTab(FILES_TAB_ID);
  }, [activateTab, ensureTab]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        {
          label: "Workspace",
          navigationMode: "tab",
          tabId: HOME_TAB_ID,
        },
        {
          label: "Files",
          navigationMode: "in-page",
          href: "/files",
          tabId: FILES_TAB_ID,
        },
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

  const mapRequirement = useCallback((requirement: RequirementApiPayload): RequirementRow => {
    const ownerName = requirement.owner
      ? `${requirement.owner.userFirstName ?? ""} ${requirement.owner.userLastName ?? ""}`.trim() ||
        requirement.owner.userEmail
      : "Unassigned";
    return {
      requirementId: requirement.requirementId,
      requirementTitle: requirement.requirementTitle ?? "Untitled requirement",
      requirementSummary: requirement.requirementSummary ?? null,
      requirementStatus: requirement.requirementStatus ?? "DRAFT",
      requirementPriority: requirement.requirementPriority ?? null,
      requirementUpdatedAt: requirement.requirementUpdatedAt ?? new Date().toISOString(),
      ownerName,
      ownerAvatarUrl: requirement.owner?.userAvatarUrl ?? null,
    };
  }, []);

  const fetchRequirements = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/requirements?workspaceId=${WORKSPACE_ID}`);
      if (!response.ok) {
        throw new Error("Failed to load requirements");
      }
      const data = await response.json();
      const mapped = (data.requirements ?? []).map(mapRequirement);
      setRequirements(mapped);
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load requirements. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [mapRequirement]);

  const handleCreateRequirement = useCallback(async () => {
    setIsCreatingRequirement(true);
    try {
      const requirement = await createRequirement({
        workspaceId: WORKSPACE_ID,
      });
      setRequirements((prev) => [mapRequirement(requirement as RequirementApiPayload), ...prev]);
    } catch (error) {
      console.error("Unable to create requirement", error);
    } finally {
      setIsCreatingRequirement(false);
    }
  }, [createRequirement, mapRequirement]);

  const handleCreateFile = useCallback(
    async (fileType: string) => {
      if (fileType === "requirement") {
        await handleCreateRequirement();
      } else {
        router.push("/files");
      }
    },
    [handleCreateRequirement, router]
  );

  useEffect(() => {
    void fetchRequirements();
  }, [fetchRequirements]);

  const filteredRequirements = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return requirements;
    return requirements.filter((requirement) => {
      return (
        requirement.requirementTitle.toLowerCase().includes(query) ||
        (requirement.requirementSummary ?? "").toLowerCase().includes(query) ||
        requirement.ownerName.toLowerCase().includes(query)
      );
    });
  }, [requirements, searchValue]);

  const handleRowClick = useCallback(
    (requirement: RequirementRow) => {
      openTab({
        id: `requirement-${requirement.requirementId}`,
        title: requirement.requirementTitle,
        navigate: true,
      });
    },
    [openTab]
  );

  const requirementColumns: ResourceTableColumn<RequirementRow>[] = useMemo(() => {
    return [
      {
        key: "name",
        label: "Name",
        render: (row) => (
          <div className="flex items-center gap-3">
            <ResourceIcon type="requirement" />
            <span className="font-medium text-foreground">{row.requirementTitle}</span>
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
        key: "status",
        label: "Status",
        render: (row) => (
          <Badge variant="secondary" className="text-xs font-medium capitalize">
            {statusLabel[row.requirementStatus]}
          </Badge>
        ),
      },
      {
        key: "updated",
        label: "Last updated",
        render: (row) => (
          <span className="text-sm text-muted-foreground">
            {format(new Date(row.requirementUpdatedAt), "MM/d/yyyy")}
          </span>
        ),
      },
    ];
  }, []);

  return (
    <div className={cn("flex flex-1 min-h-0 bg-card", isAiPanelOpen ? "flex-row" : "flex-col")}>
      <FileListSection
        filters={fileFilters}
        activeFilter={selectedFilter}
        onFilterChange={setSelectedFilter}
        createOptions={fileTypes}
        onCreate={(value) => {
          void handleCreateFile(value);
        }}
        creating={isCreatingRequirement}
        searchPlaceholder="Search files..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        showEmptyState={!isLoading && filteredRequirements.length === 0}
        emptyState={
          <EmptyState
            title="No files yet"
            description="Create a requirement to get started."
            actions={
              <Button size="sm" onClick={() => void handleCreateRequirement()}>
                New requirement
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
            rows={filteredRequirements}
            columns={requirementColumns}
            isLoading={isLoading}
            emptyLabel="No requirements found."
            onRowClick={handleRowClick}
            getRowId={(row) => row.requirementId}
          />
        </div>
      </FileListSection>
      <SpeqqAIPanel open={isAiPanelOpen} onClose={() => setIsAiPanelOpen(false)} />
    </div>
  );
}
