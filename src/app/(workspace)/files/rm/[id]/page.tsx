"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { format } from "date-fns";
import { Calendar, X, ArrowRight, Plus, ChevronDown } from "lucide-react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID, ROADMAPS_TAB_ID } from "@/components/workspace/workspace-tabs";
import { FileListSection } from "@/components/workspace/file-list-section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { ProjectPageWrapper } from "@/components/workspace/project-page-wrapper";
import { RequirementPageWrapper } from "@/components/workspace/requirement-page-wrapper";
import { ProjectPropertiesBar, RequirementPropertiesBar } from "@/components/workspace/document-properties-bar";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  KanbanProvider,
  KanbanBoard,
  KanbanHeader,
  KanbanCards,
  KanbanCard,
  type DragEndEvent,
} from "@/components/ui/shadcn-io/kanban";
import { MouseSensor, TouchSensor, KeyboardSensor, useSensor, useSensors } from "@dnd-kit/core";
import { ProjectDetailContent } from "@/components/projects/project-detail-content";
import { RequirementDetailContent } from "@/components/requirements/requirement-detail-content";

const WORKSPACE_ID = "workspace-consumer-platform";

type RoadmapItem = {
  id: string;
  name: string;
  column: string;
  type: "project" | "requirement";
  itemId: string;
  itemName: string;
  itemDescription: string | null;
  status: string;
  priority?: string;
  dueDate: string | null;
  requirementsCount?: number;
  completedRequirementsCount?: number;
  owner: {
    userFirstName: string | null;
    userLastName: string | null;
    userEmail: string;
    userAvatarUrl?: string | null;
  } | null;
};

type PhaseColumn = {
  id: string;
  name: string;
};

type ApiUser = {
  userId?: string;
  userFirstName: string | null;
  userLastName: string | null;
  userEmail: string;
  userAvatarUrl?: string | null;
};

type RoadmapApiProject = {
  projectId: string;
  projectName: string;
  projectDescription: string | null;
  projectStatus: string;
  projectPriority?: string | null;
  projectDueDate?: string | null;
  leadUserId?: string | null;
  lead?: ApiUser | null;
  requirements?: Array<{ requirementStatus: string }>;
};

type RoadmapApiRequirement = {
  requirementId: string;
  requirementTitle: string;
  requirementBody: string | null;
  requirementStatus: string;
  requirementPriority?: string | null;
  requirementDueDate?: string | null;
  assignee?: ApiUser | null;
};

type RoadmapApiItem = {
  id: string;
  phase: string;
  project?: RoadmapApiProject | null;
  requirement?: RoadmapApiRequirement | null;
};

const DEFAULT_PHASES: PhaseColumn[] = [
  { id: "backlog", name: "Backlog" },
  { id: "2025-Q1", name: "Q1 2025" },
  { id: "2025-Q2", name: "Q2 2025" },
  { id: "2025-Q3", name: "Q3 2025" },
  { id: "2025-Q4", name: "Q4 2025" },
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

function formatLabel(value: string): string {
  return value
    .toLowerCase()
    .split(/[_\s]+/)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  DRAFT: "bg-slate-800 text-slate-100",
  IN_REVIEW: "bg-amber-500/20 text-amber-100",
  APPROVED: "bg-emerald-500/20 text-emerald-100",
  ARCHIVED: "bg-slate-700 text-slate-300",
  IN_PROGRESS: "bg-sky-500/20 text-sky-100",
  BACKLOG: "bg-purple-500/20 text-purple-100",
  COMPLETED: "bg-emerald-500/20 text-emerald-100",
  PAUSED: "bg-orange-500/20 text-orange-100",
};

function getStatusBadgeClass(status?: string | null): string {
  if (!status) return "bg-muted text-muted-foreground";
  const key = status.toUpperCase();
  return STATUS_BADGE_STYLES[key] ?? "bg-muted text-muted-foreground";
}

export default function RoadmapDetailPage() {
  const router = useRouter();
  const params = useParams();
  const roadmapId = params.id as string;
  const { ensureTab, activateTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const [roadmapName, setRoadmapName] = useState("Loading...");
  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [phases] = useState<PhaseColumn[]>(DEFAULT_PHASES);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [sheetTitle, setSheetTitle] = useState<string | null>(null);
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [activeSheetItem, setActiveSheetItem] = useState<{ type: "project" | "requirement"; id: string } | null>(null);
  const [viewMode, setViewMode] = useState<"all" | "projects">("all");

  // Configure sensors with activation constraints to allow button clicks
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10, // Require 10px movement before drag starts
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,    // 250ms delay before drag starts
        tolerance: 5,  // Allow 5px movement within delay
      },
    }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    const tabId = `roadmap-${roadmapId}`;
    ensureTab(tabId, roadmapName, false);
    activateTab(tabId);
  }, [activateTab, ensureTab, roadmapId, roadmapName]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "Roadmaps", navigationMode: "in-page", href: "/roadmaps", tabId: ROADMAPS_TAB_ID },
        { label: roadmapName, navigationMode: "in-page", href: `/roadmaps/${roadmapId}`, tabId: `roadmap-${roadmapId}` },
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
  }, [router, setNavigationState, isAiPanelOpen, roadmapId, roadmapName]);

  const fetchRoadmap = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/roadmaps/${roadmapId}?workspaceId=${WORKSPACE_ID}`);
      if (!response.ok) {
        throw new Error("Failed to load roadmap");
      }
      const data = await response.json();

      setRoadmapName(data.roadmap.roadmapName);

      // Transform API response to kanban format
      const allItems: RoadmapItem[] = [];
      type ApiRequirementSummary = { requirementStatus: string };
      const apiItems: RoadmapApiItem[] = Array.isArray(data.items) ? data.items : [];

      apiItems.forEach((item) => {
        if (item.project) {
          const lead = item.project.lead;
          const requirementSummaries: ApiRequirementSummary[] = Array.isArray(item.project.requirements)
            ? item.project.requirements
            : [];
          allItems.push({
            id: item.id,
            name: item.project.projectName,
            column: item.phase,
            type: "project",
            itemId: item.project.projectId,
            itemName: item.project.projectName,
            itemDescription: item.project.projectDescription,
            status: item.project.projectStatus,
            priority: item.project.projectPriority,
            dueDate: item.project.projectDueDate,
            requirementsCount: requirementSummaries.length,
            completedRequirementsCount: requirementSummaries.filter((req) => req.requirementStatus === "APPROVED").length,
            owner: lead
              ? {
                  userFirstName: lead.userFirstName ?? null,
                  userLastName: lead.userLastName ?? null,
                  userEmail: lead.userEmail,
                  userAvatarUrl: lead.userAvatarUrl ?? null,
                }
              : null,
          });
        } else if (item.requirement) {
          const assignee = item.requirement.assignee;
          allItems.push({
            id: item.id,
            name: item.requirement.requirementTitle,
            column: item.phase,
            type: "requirement",
            itemId: item.requirement.requirementId,
            itemName: item.requirement.requirementTitle,
            itemDescription: item.requirement.requirementBody,
            status: item.requirement.requirementStatus,
            dueDate: item.requirement.requirementDueDate ?? null,
            owner: assignee
              ? {
                  userFirstName: assignee.userFirstName ?? null,
                  userLastName: assignee.userLastName ?? null,
                  userEmail: assignee.userEmail,
                  userAvatarUrl: assignee.userAvatarUrl ?? null,
                }
              : null,
          });
        }
      });

      setItems(allItems);
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load roadmap. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [roadmapId]);

  useEffect(() => {
    void fetchRoadmap();
  }, [fetchRoadmap]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeItem = items.find(item => item.id === active.id);
    if (!activeItem) return;

    // Find the new column
    const overItem = items.find(item => item.id === over.id);
    const newPhase = overItem?.column || phases.find(p => p.id === over.id)?.id;

    if (!newPhase) return;

    // Update backend
    try {
      const response = await fetch("/api/roadmaps/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roadmapItemId: activeItem.id,
          newPhase,
          newOrder: 0,
          workspaceId: WORKSPACE_ID,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update roadmap");
      }

      // Refetch to get latest state
      await fetchRoadmap();
    } catch (error) {
      console.error("Failed to update item phase:", error);
      setErrorMessage("Failed to update item phase. Please try again.");
    }
  }, [items, phases, fetchRoadmap]);

  const handleItemClick = useCallback(
    (item: RoadmapItem) => {
      if (item.type === "project") {
        setActiveSheetItem({ type: "project", id: item.itemId });
        setSheetTitle(item.itemName || "Untitled project");
      } else if (item.type === "requirement") {
        setActiveSheetItem({ type: "requirement", id: item.itemId });
        setSheetTitle(item.itemName || "Untitled feature");
      }
    },
    []
  );

  const handleCreateRoadmapItem = useCallback(
    async (type: "project" | "feature", phase = "backlog") => {
      setIsCreatingItem(true);
      try {
        const response = await fetch(`/api/roadmaps/${roadmapId}/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            workspaceId: WORKSPACE_ID,
            phase,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create roadmap item");
        }

        await fetchRoadmap();
      } catch (error) {
        console.error("Unable to create roadmap item", error);
        setErrorMessage("Failed to create item. Please try again.");
      } finally {
        setIsCreatingItem(false);
      }
    },
    [roadmapId, fetchRoadmap]
  );

  return (
    <div className={cn("flex flex-1 min-h-0 bg-card", isAiPanelOpen ? "flex-row" : "flex-col")}>
      <FileListSection
        createOptions={[
          {
            label: "Project",
            value: "project",
            resourceType: "project",
          },
          {
            label: "Feature",
            value: "feature",
            resourceType: "requirement",
          },
        ]}
        onCreate={(value) => {
          void handleCreateRoadmapItem(value === "feature" ? "feature" : "project");
        }}
        creating={isCreatingItem}
        searchPlaceholder="Search items..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        showEmptyState={false}
        emptyState={null}
        toolbarRight={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                View: {viewMode === "all" ? "Projects + Features" : "Projects only"}
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[12rem]">
              <DropdownMenuItem onClick={() => setViewMode("all")}>Projects + Features</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setViewMode("projects")}>Projects only</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        <div className="space-y-4">
          {errorMessage ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {errorMessage}
            </div>
          ) : null}

          {!isLoading && (
            <div className="h-[calc(100vh-200px)]">
              <KanbanProvider
                columns={phases}
                data={items}
                onDataChange={setItems}
                onDragEnd={handleDragEnd}
                sensors={sensors}
              >
                {(column) => (
                    <KanbanBoard key={column.id} id={column.id}>
                      <KanbanHeader>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span>{column.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {items.filter(
                                (item) =>
                                  item.column === column.id && (viewMode === "all" || item.type === "project")
                              ).length}
                            </Badge>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                <Plus className="h-4 w-4" />
                                <span className="sr-only">Add roadmap item</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => void handleCreateRoadmapItem("project", column.id)}>
                                Add project
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => void handleCreateRoadmapItem("feature", column.id)}>
                                Add feature
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </KanbanHeader>
                      <KanbanCards<RoadmapItem>
                        id={column.id}
                        filter={viewMode === "projects" ? (card) => card.type === "project" : undefined}
                      >
                      {(item) => (
                        <KanbanCard
                          key={item.id}
                          id={item.id}
                          name={item.name}
                          column={item.column}
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-semibold text-sm line-clamp-2">{item.itemName}</h4>
                              <div className="flex items-center gap-1">
                                {item.status ? (
                                  <Badge className={cn("text-xs font-medium border-0", getStatusBadgeClass(item.status))}>
                                    {formatLabel(item.status)}
                                  </Badge>
                                ) : null}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleItemClick(item);
                                  }}
                                  onPointerDown={(e) => e.stopPropagation()}
                                >
                                  <ArrowRight className="h-3 w-3" />
                                  <span className="sr-only">Open {item.itemName}</span>
                                </Button>
                              </div>
                            </div>

                            {item.itemDescription && (
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {item.itemDescription}
                              </p>
                            )}

                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Avatar size="sm">
                                {item.owner?.userAvatarUrl ? (
                                  <AvatarImage
                                    src={item.owner.userAvatarUrl}
                                    alt={item.owner.userFirstName ?? item.owner.userEmail}
                                  />
                                ) : null}
                                <AvatarFallback size="sm">
                                  {getInitials(
                                    item.owner
                                      ? `${item.owner.userFirstName ?? ""} ${item.owner.userLastName ?? ""}`.trim() || item.owner.userEmail
                                      : "U"
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-xs">
                                {item.owner
                                  ? `${item.owner.userFirstName ?? ""} ${item.owner.userLastName ?? ""}`.trim() || item.owner.userEmail
                                  : "Unassigned"}
                              </span>
                            </div>

                            {item.dueDate && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                <span>{format(new Date(item.dueDate), "MMM d, yyyy")}</span>
                              </div>
                            )}

                          </div>
                        </KanbanCard>
                      )}
                    </KanbanCards>
                  </KanbanBoard>
                )}
              </KanbanProvider>
            </div>
          )}
        </div>
      </FileListSection>

      <Sheet
        open={Boolean(activeSheetItem)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveSheetItem(null);
            setSheetTitle(null);
          }
        }}
      >
        <SheetContent className="sm:max-w-lg bg-card">
          {activeSheetItem?.type === "project" ? (
            <ProjectPageWrapper projectId={activeSheetItem.id}>
              <div className="flex h-full flex-col overflow-hidden">
                <SheetHeader className="px-6 pt-6 pb-4">
                  <div className="flex items-center justify-between">
                    <SheetTitle>{sheetTitle ?? "Project Details"}</SheetTitle>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                      </Button>
                    </SheetClose>
                  </div>
                </SheetHeader>
                <ProjectPropertiesBar />
                <div className="flex-1">
                  <ProjectDetailContent projectId={activeSheetItem.id} inSheet onTitleSync={setSheetTitle} />
                </div>
              </div>
            </ProjectPageWrapper>
          ) : null}
          {activeSheetItem?.type === "requirement" ? (
            <RequirementPageWrapper requirementId={activeSheetItem.id}>
              <div className="flex h-full flex-col overflow-hidden">
                <SheetHeader className="px-6 pt-6 pb-4">
                  <div className="flex items-center justify-between">
                    <SheetTitle>{sheetTitle ?? "Feature Details"}</SheetTitle>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                      </Button>
                    </SheetClose>
                  </div>
                </SheetHeader>
                <RequirementPropertiesBar />
                <div className="flex-1">
                  <RequirementDetailContent
                    requirementId={activeSheetItem.id}
                    inSheet
                    onTitleSync={setSheetTitle}
                  />
                </div>
              </div>
            </RequirementPageWrapper>
          ) : null}
        </SheetContent>
      </Sheet>

      <SpeqqAIPanel open={isAiPanelOpen} />
    </div>
  );
}
