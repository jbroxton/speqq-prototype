"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Briefcase } from "lucide-react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID, PROJECTS_TAB_ID } from "@/components/workspace/workspace-tabs";
import { FileListSection } from "@/components/workspace/file-list-section";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ResourceTable, type ResourceTableColumn } from "@/components/workspace/resource-table";
import { useProjectActions } from "@/hooks/use-project-actions";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { cn } from "@/lib/utils";

const WORKSPACE_ID = "workspace-consumer-platform";

type ProjectRow = {
  projectId: string;
  projectName: string;
  projectDescription: string | null;
  projectStatus: string;
  projectPriority: string;
  projectDueDate: string | null;
  requirementsCount: number;
  leadName: string;
  leadAvatarUrl: string | null;
};

type ProjectApiPayload = {
  projectId: string;
  projectName?: string | null;
  projectDescription?: string | null;
  projectStatus?: string | null;
  projectPriority?: string | null;
  projectDueDate?: string | null;
  requirements?: { requirementId: string }[];
  lead?: {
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

function formatLabel(value: string): string {
  return value
    .toLowerCase()
    .split(/[_\s]+/)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export default function ProjectsPage() {
  const router = useRouter();
  const { ensureTab, activateTab, openTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();
  const { createProject } = useProjectActions();

  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);

  useEffect(() => {
    ensureTab(PROJECTS_TAB_ID, "Projects", false);
    activateTab(PROJECTS_TAB_ID);
  }, [activateTab, ensureTab]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "Projects", navigationMode: "in-page", href: "/projects", tabId: PROJECTS_TAB_ID },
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

  const mapProject = useCallback((project: ProjectApiPayload): ProjectRow => {
    const leadName = project.lead
      ? `${project.lead.userFirstName ?? ""} ${project.lead.userLastName ?? ""}`.trim() || project.lead.userEmail
      : "Unassigned";
    return {
      projectId: project.projectId,
      projectName: project.projectName ?? "Untitled project",
      projectDescription: project.projectDescription ?? null,
      projectStatus: project.projectStatus ?? "PLANNED",
      projectPriority: project.projectPriority ?? "MEDIUM",
      projectDueDate: project.projectDueDate ?? null,
      requirementsCount: project.requirements?.length ?? 0,
      leadName,
      leadAvatarUrl: project.lead?.userAvatarUrl ?? null,
    };
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/projects?workspaceId=${WORKSPACE_ID}`);
      if (!response.ok) {
        throw new Error("Failed to load projects");
      }
      const data = await response.json();
      setProjects((data.projects ?? []).map(mapProject));
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load projects. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [mapProject]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter((project) => {
      return (
        project.projectName.toLowerCase().includes(query) ||
        (project.projectDescription ?? "").toLowerCase().includes(query)
      );
    });
  }, [projects, searchValue]);

  const handleCreateProject = useCallback(async () => {
    setIsCreatingProject(true);
    try {
      const project = await createProject({ workspaceId: WORKSPACE_ID });
      if (project) {
        setProjects((prev) => [mapProject(project as ProjectApiPayload), ...prev]);
      }
    } catch (error) {
      console.error("Unable to create project", error);
    } finally {
      setIsCreatingProject(false);
    }
  }, [createProject, mapProject]);

  const handleRowClick = useCallback(
    (project: ProjectRow) => {
      openTab({
        id: `project-${project.projectId}`,
        title: project.projectName,
        navigate: true,
      });
    },
    [openTab]
  );

  const projectColumns: ResourceTableColumn<ProjectRow>[] = useMemo(() => {
    return [
      {
        key: "name",
        label: "Name",
        render: (row) => (
          <div className="flex items-center gap-3">
            <ResourceIcon type="project" aria-hidden="true" />
            <span className="font-medium text-foreground">{row.projectName}</span>
          </div>
        ),
      },
      {
        key: "owner",
        label: "Owner",
        render: (row) => (
          <div className="flex items-center gap-2">
            <Avatar size="sm">
              {row.leadAvatarUrl ? (
                <Image
                  src={row.leadAvatarUrl}
                  alt={row.leadName}
                  width={24}
                  height={24}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <AvatarFallback size="sm">{getInitials(row.leadName)}</AvatarFallback>
              )}
            </Avatar>
            <span className="text-sm text-muted-foreground">{row.leadName || "Unassigned"}</span>
          </div>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (row) => (
          <Badge variant="secondary" className="text-xs font-medium capitalize">
            {formatLabel(row.projectStatus)}
          </Badge>
        ),
      },
      {
        key: "priority",
        label: "Priority",
        render: (row) => (
          <Badge variant="secondary" className="text-xs font-medium capitalize">
            {formatLabel(row.projectPriority)}
          </Badge>
        ),
      },
      {
        key: "due",
        label: "Due date",
        render: (row) => (
          <span className="text-sm text-muted-foreground">
            {row.projectDueDate ? format(new Date(row.projectDueDate), "MMM d, yyyy") : "—"}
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
            label: "Project",
            value: "project",
            resourceType: "project",
          },
        ]}
        onCreate={() => {
          void handleCreateProject();
        }}
        creating={isCreatingProject}
        searchPlaceholder="Search projects..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        showEmptyState={!isLoading && filteredProjects.length === 0}
        emptyState={
          <EmptyState
            // TODO: Replace with <ResourceIcon type="project"> once EmptyState supports custom icon nodes.
            icon={Briefcase}
            title="No projects yet"
            description="Start by creating a project to organize your requirements and roadmaps."
            actions={
              <Button size="sm" className="gap-2" onClick={() => void handleCreateProject()}>
                New project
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
            rows={filteredProjects}
            columns={projectColumns}
            isLoading={isLoading}
            emptyLabel="No projects found."
            onRowClick={handleRowClick}
            getRowId={(row) => row.projectId}
          />
        </div>
      </FileListSection>
      <SpeqqAIPanel open={isAiPanelOpen} onClose={() => setIsAiPanelOpen(false)} />
    </div>
  );
}
