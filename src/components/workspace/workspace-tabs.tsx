"use client";

import * as React from "react";
import { Home, Inbox, Plus, X, Blocks, FolderKanban, Briefcase, Gpu } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { unreadInboxCount } from "@/data/inbox";
import { ResourceIcon } from "@/components/workspace/resource-icon";

export const HOME_TAB_ID = "home";
export const INBOX_TAB_ID = "inbox";
export const MARKETPLACE_TAB_ID = "marketplace-tab";
export const AI_TAB_ID = "ai-tab";
export const FILES_TAB_ID = "files-tab";
export const PROJECTS_TAB_ID = "projects-tab";
export const ROADMAPS_TAB_ID = "roadmaps-tab";
export const WORKSPACE_TAB_HEIGHT = 52; // in pixels

export type WorkspaceTab = {
  id: string;
  title: string;
  closable: boolean;
};

type WorkspaceTabsProps = {
  tabs: WorkspaceTab[];
  activeTabId: string;
  onTabChange: (tabId: string) => void;
  onAddTab: () => void;
  onCloseTab: (tabId: string) => void;
  leftSlot?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};
export function WorkspaceTabs({
  tabs,
  activeTabId,
  onTabChange,
  onAddTab,
  onCloseTab,
  leftSlot,
  className,
  style,
}: WorkspaceTabsProps) {
  const handleCloseInteraction = (
    event: React.MouseEvent<HTMLSpanElement> | React.KeyboardEvent<HTMLSpanElement>,
    tabId: string
  ) => {
    if ("key" in event) {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }
    }

    event.preventDefault();
    event.stopPropagation();
    onCloseTab(tabId);
  };

  return (
    <Tabs value={activeTabId} onValueChange={onTabChange} className="w-full" style={style}>
      <div
        className={cn(
          "flex h-[var(--workspace-tabs-height,52px)] min-h-[var(--workspace-tabs-height,52px)] items-center gap-3 bg-[color-mix(in_oklab,var(--card) 70%,transparent)] px-6",
          className
        )}
      >
        {leftSlot ? <div className="flex items-center gap-2">{leftSlot}</div> : null}
        <ScrollArea className="flex-1 [&_[data-slot='scroll-area-scrollbar']]:hidden">
          <TabsList className="flex h-9 w-max items-center gap-1 rounded-none bg-transparent p-0">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="group relative flex h-8 items-center gap-2 rounded-md border border-transparent bg-muted/40 px-3 text-sm font-medium transition-colors data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                {tab.id === HOME_TAB_ID ? (
                  <Home className="h-4 w-4" aria-hidden="true" />
                ) : tab.id === INBOX_TAB_ID ? (
                  <Inbox className="h-4 w-4" aria-hidden="true" />
                ) : tab.id === MARKETPLACE_TAB_ID ? (
                  <Blocks className="h-4 w-4" aria-hidden="true" />
                ) : tab.id === AI_TAB_ID ? (
                  <Gpu className="h-4 w-4" aria-hidden="true" />
                ) : tab.id === FILES_TAB_ID ? (
                  <FolderKanban className="h-4 w-4" aria-hidden="true" />
                ) : tab.id === PROJECTS_TAB_ID ? (
                  // TODO: Switch this fixed Projects tab icon to <ResourceIcon type="project"> for consistency with dynamic tabs.
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                ) : tab.id.startsWith("requirement-") ? (
                  <ResourceIcon type="requirement" size="xs" variant="ghost" className="border-none" />
                ) : tab.id.startsWith("project-") ? (
                  <ResourceIcon type="project" size="xs" variant="ghost" className="border-none" />
                ) : tab.id.startsWith("roadmap-") ? (
                  <ResourceIcon type="roadmap" size="xs" variant="ghost" className="border-none" />
                ) : null}
                {tab.id !== HOME_TAB_ID &&
                tab.id !== INBOX_TAB_ID &&
                tab.id !== MARKETPLACE_TAB_ID &&
                tab.id !== AI_TAB_ID &&
                tab.id !== FILES_TAB_ID &&
                tab.id !== PROJECTS_TAB_ID ? (
                  <span className="truncate">{tab.title}</span>
                ) : null}
                {tab.id === INBOX_TAB_ID ? (
                  <Badge
                    variant="destructive"
                    className="ml-1 h-5 min-w-[1.5rem] justify-center px-1 text-[10px]"
                  >
                    {unreadInboxCount}
                  </Badge>
                ) : null}
                {tab.id !== HOME_TAB_ID && tab.closable && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Close ${tab.title}`}
                    onClick={(event) => handleCloseInteraction(event, tab.id)}
                    onKeyDown={(event) => handleCloseInteraction(event, tab.id)}
                    className="inline-flex size-4 items-center justify-center rounded opacity-0 transition hover:bg-muted group-hover:opacity-100 group-data-[state=active]:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </ScrollArea>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 rounded-md border border-transparent hover:bg-muted/60"
          onClick={onAddTab}
        >
          <Plus className="h-4 w-4" />
          <span className="sr-only">Open new tab</span>
        </Button>
      </div>
    </Tabs>
  );
}
