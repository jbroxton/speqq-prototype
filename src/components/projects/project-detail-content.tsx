"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { PanelRight } from "lucide-react";

import { RequirementEditor } from "@/components/requirements/requirement-editor";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID, PROJECTS_TAB_ID } from "@/components/workspace/workspace-tabs";
import { ProjectPropertiesTrigger } from "@/components/workspace/document-properties";
import { Separator } from "@/components/ui/separator";
import { FileListSection } from "@/components/workspace/file-list-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ResourceTable, type ResourceTableColumn } from "@/components/workspace/resource-table";
import { useRequirementActions } from "@/hooks/use-requirement-actions";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { cn } from "@/lib/utils";

type RequirementStatusValue = "DRAFT" | "IN_REVIEW" | "APPROVED" | "ARCHIVED";
type RequirementPriorityValue = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

type ProjectRequirementRow = {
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

interface ProjectDetailContentProps {
  projectId: string;
  inSheet?: boolean;
  onTitleSync?: (title: string) => void;
}

export function ProjectDetailContent({ projectId, inSheet = false, onTitleSync }: ProjectDetailContentProps) {
  const router = useRouter();
  const { ensureTab, activateTab, openTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();
  const { createRequirement } = useRequirementActions();
  const tabId = useMemo(() => `project-${projectId}`, [projectId]);

  const [title, setTitle] = useState("Untitled project");
  const [body, setBody] = useState("");
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [teamspaceTag, setTeamspaceTag] = useState<string | null>(null);
  const [requirements, setRequirements] = useState<ProjectRequirementRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCreatingRequirement, setIsCreatingRequirement] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);

  const statusLabel = useMemo<Record<RequirementStatusValue, string>>(
    () => ({
      DRAFT: "Draft",
      IN_REVIEW: "In Review",
      APPROVED: "Approved",
      ARCHIVED: "Archived",
    }),
    []
  );

  useEffect(() => {
    if (inSheet) return;
    ensureTab(tabId, title || "Untitled project", true);
    activateTab(tabId);
  }, [activateTab, ensureTab, tabId, title, inSheet]);

  useEffect(() => {
    if (inSheet) return;
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "Projects", navigationMode: "tab", tabId: PROJECTS_TAB_ID },
        {
          label: title || "Untitled project",
          navigationMode: "in-page",
          href: `/files/p/${projectId}`,
          tabId,
        },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
      currentTitleEditor: {
        value: title,
        onChange: setTitle,
        placeholder: "Untitled project",
      },
      rightActions: [
        <ProjectPropertiesTrigger
          key="project-properties"
          triggerVariant="ghost"
          triggerSize="icon"
          triggerClassName="h-8 w-8 rounded-md"
          triggerContent={<PanelRight className="h-4 w-4" aria-hidden="true" />}
        />,
        <SpeqqAINavButton key="speqq-ai-nav" pressed={isAiPanelOpen} onClick={() => setIsAiPanelOpen((prev) => !prev)} />,
      ],
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [projectId, router, setNavigationState, tabId, title, isAiPanelOpen, inSheet]);

  const getInitials = useCallback((name: string) => {
    return (
      name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("") || "?"
    )
      .slice(0, 2)
      .toUpperCase();
  }, []);

  const mapRequirement = useCallback((requirement: RequirementApiPayload): ProjectRequirementRow => {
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

  const fetchProject = useCallback(async () => {
    if (!projectId) return;
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/projects/${projectId}`);
      if (!response.ok) {
        throw new Error("Failed to load project");
      }
      const data = await response.json();
      const project = data.project;
      setTitle(project?.projectName ?? "Untitled project");
      setBody(project?.projectDescription ?? "");
      setWorkspaceId(project?.workspaceId ?? null);
      setTeamspaceTag(project?.teamspaceTag ?? null);
      setRequirements((project?.requirements ?? []).map(mapRequirement));
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [mapRequirement, projectId]);

  useEffect(() => {
    void fetchProject();
  }, [fetchProject]);

  const handleCreateRequirement = useCallback(async () => {
    if (!workspaceId) return;
    setIsCreatingRequirement(true);
    try {
      const requirement = await createRequirement({
        workspaceId,
        projectId,
        teamspaceTag,
      });
      setRequirements((prev) => [mapRequirement(requirement), ...prev]);
    } catch (error) {
      console.error("Unable to create project requirement", error);
    } finally {
      setIsCreatingRequirement(false);
    }
  }, [createRequirement, mapRequirement, projectId, teamspaceTag, workspaceId]);

  const handleRequirementClick = useCallback(
    (requirement: ProjectRequirementRow) => {
      openTab({
        id: `requirement-${requirement.requirementId}`,
        title: requirement.requirementTitle,
        navigate: true,
      });
    },
    [openTab]
  );

  useEffect(() => {
    if (inSheet) {
      onTitleSync?.(title || "Untitled project");
    }
  }, [inSheet, onTitleSync, title]);

  const requirementColumns: ResourceTableColumn<ProjectRequirementRow>[] = useMemo(() => {
    return [
      {
        key: "name",
        label: "Name",
        render: (row) => (
            <div className="flex items-center gap-3">
              <ResourceIcon type="requirement" aria-hidden="true" />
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
            {format(new Date(row.requirementUpdatedAt), "MMM d, yyyy")}
          </span>
        ),
      },
    ];
  }, [getInitials, statusLabel]);

  return (
    <div className={cn("flex flex-1 min-h-0 min-w-0 bg-card", !inSheet && isAiPanelOpen ? "flex-row" : "flex-col")}>
      <div className="flex flex-1 min-h-0 min-w-0 flex-col bg-card shadow-sm overflow-hidden">
        <RequirementEditor
          title={title}
          body={body}
          onTitleChange={setTitle}
          onBodyChange={setBody}
          className="flex-none"
          showTitleInput={!inSheet}
          layout={inSheet ? "compact" : "default"}
        />
        <Separator className="bg-border/60" />
        <div className="flex flex-1 flex-col bg-card min-w-0">
          <FileListSection
            title="Project files"
            createOptions={[
              { label: "Requirement", value: "requirement", resourceType: "requirement" },
            ]}
            onCreate={() => {
              void handleCreateRequirement();
            }}
            creating={isCreatingRequirement}
            searchPlaceholder="Search project files..."
            showEmptyState={!isLoading && requirements.length === 0}
            emptyState={
              <EmptyState
                title="No requirements yet"
                description="Start by drafting a requirement for this project."
                className="border border-dashed border-border/60 bg-card/80"
                actions={
                  <Button size="sm" className="gap-2" onClick={() => void handleCreateRequirement()}>
                    Create requirement
                  </Button>
                }
              />
            }
          >
            <div className="space-y-4 min-w-0">
              {errorMessage ? (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                  {errorMessage}
                </div>
              ) : null}

              <ResourceTable
                rows={requirements}
                columns={requirementColumns}
                isLoading={isLoading}
                emptyLabel="No requirements found."
                onRowClick={handleRequirementClick}
                getRowId={(row) => row.requirementId}
              />
            </div>
          </FileListSection>
        </div>
      </div>
      {!inSheet && <SpeqqAIPanel open={isAiPanelOpen} onClose={() => setIsAiPanelOpen(false)} />}
    </div>
  );
}
