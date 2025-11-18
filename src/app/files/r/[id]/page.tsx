"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import type { RequirementRecord } from "@/lib/data/requirements";
import { RequirementEditor } from "@/components/requirements/requirement-editor";
import { RequirementTablePanel } from "@/components/requirements/requirement-table-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import type { WorkspaceBreadcrumb } from "@/components/workspace/workspace-navigator";
import { HOME_TAB_ID, FILES_TAB_ID } from "@/components/workspace/workspace-tabs";
import { RequirementPropertiesTrigger } from "@/components/workspace/document-properties";
import { PanelRight } from "lucide-react";
import { SpeqqAINavButton } from "@/components/workspace/speqq-ai/speqq-ai-nav-button";
import { SpeqqAIPanel } from "@/components/workspace/speqq-ai/speqq-ai-panel";
import { cn } from "@/lib/utils";

export default function RequirementDetailPage() {
  const params = useParams();
  const router = useRouter();
  const requirementId = params.id as string;

  const { ensureTab, activateTab, openTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const requirementTabId = `requirement-${requirementId}`;
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);

  const tabTitle = useMemo(() => getRequirementTitle(requirementId, title), [requirementId, title]);

  const breadcrumbs = useMemo<WorkspaceBreadcrumb[]>(
    () => [
      {
        label: "Workspace",
        navigationMode: "tab",
        tabId: HOME_TAB_ID,
      },
      {
        label: "Files",
        navigationMode: "tab",
        tabId: FILES_TAB_ID,
      },
      {
        label: tabTitle,
        navigationMode: "in-page",
        href: `/files/r/${requirementId}`,
        tabId: requirementTabId,
      },
    ],
    [requirementId, tabTitle, requirementTabId]
  );

  const handleOpenRequirementTab = useCallback(() => {
    openTab({
      id: requirementTabId,
      title: tabTitle,
      closable: true,
      navigate: true,
    });
  }, [openTab, requirementTabId, tabTitle]);

  useEffect(() => {
    ensureTab(requirementTabId, tabTitle, true);
    activateTab(requirementTabId);
  }, [activateTab, ensureTab, requirementTabId, tabTitle]);

  useEffect(() => {
    let isCurrent = true;

    async function fetchRequirement() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await fetch(`/api/requirements/${requirementId}`);
        if (response.status === 404) {
          if (isCurrent) {
            setLoadError("Requirement not found");
          }
          return;
        }
        if (!response.ok) {
          throw new Error("Failed to load requirement");
        }
        const data = await response.json();
        if (isCurrent) {
          const fetchedRequirement: RequirementRecord | null = data.requirement ?? null;
          setTitle(fetchedRequirement?.requirementTitle ?? "");
          setBody(fetchedRequirement?.requirementBody ?? "");
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError("Unable to load this requirement");
        }
        console.error("Failed to fetch requirement", error);
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    fetchRequirement();

    return () => {
      isCurrent = false;
    };
  }, [requirementId]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs,
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
      onOpenCurrentInNewTab: handleOpenRequirementTab,
      currentTitleEditor: {
        value: title,
        onChange: setTitle,
        placeholder: "Untitled requirement",
      },
      rightActions: [
        <RequirementPropertiesTrigger
          key="requirement-properties"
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
  }, [breadcrumbs, handleOpenRequirementTab, router, setNavigationState, title, isAiPanelOpen]);

  return (
    <div className={cn("flex flex-1 min-h-0 bg-card", isAiPanelOpen ? "flex-row" : "flex-col")}>
      <div className="flex w-full flex-1 flex-col bg-card">
        {isLoading ? (
          <div className="flex flex-1 flex-col overflow-hidden bg-card shadow-sm">
            <RequirementEditorSkeleton />
          </div>
        ) : loadError ? (
          <div className="flex flex-1 flex-col items-center justify-center space-y-3 text-center">
            <h2 className="text-2xl font-semibold text-foreground">Something went wrong</h2>
            <p className="text-sm text-muted-foreground">{loadError}</p>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden bg-card shadow-sm">
            <RequirementEditor
              title={title}
              body={body}
              onTitleChange={setTitle}
              onBodyChange={setBody}
              className="flex-none"
              showTitleInput={false}
            />
            <Separator className="bg-border/60" />
            <RequirementTablePanel
              requirementId={requirementId}
              className="flex-1 overflow-auto"
            />
          </div>
        )}
      </div>
      <SpeqqAIPanel open={isAiPanelOpen} onClose={() => setIsAiPanelOpen(false)} />
    </div>
  );
}

function RequirementEditorSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="px-6 py-4">
        <Skeleton className="h-6 w-64" />
      </div>
      <div className="px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-12" />
        </div>
      </div>
      <div className="flex flex-1 flex-col md:flex-row">
        <div className="flex-1 px-6 py-6">
          <Skeleton className="h-[320px] w-full" />
        </div>
        <div className="border-t border-border/60 px-4 py-4 md:w-64 md:border-t-0 md:border-l">
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
      <div className="border-t border-border/60 px-6 py-6">
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

function getRequirementTitle(id: string, currentTitle: string): string {
  if (currentTitle.trim()) {
    return currentTitle.trim();
  }
  return id.startsWith("r-") ? "Untitled" : `Requirement ${id}`;
}
