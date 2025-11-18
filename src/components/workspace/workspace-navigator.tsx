"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, SquareArrowOutUpRight } from "lucide-react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

export type BreadcrumbNavigationMode = "tab" | "in-page" | "new-tab";

export type WorkspaceBreadcrumb = {
  label: string;
  href?: string;
  navigationMode?: BreadcrumbNavigationMode;
  tabId?: string;
};

type WorkspaceNavigatorProps = {
  breadcrumbs?: WorkspaceBreadcrumb[];
  onNavigateBack?: () => void;
  onNavigateForward?: () => void;
  onOpenCurrentInNewTab?: () => void;
  className?: string;
  currentTitleEditor?: {
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    placeholder?: string;
    disabled?: boolean;
  };
  rightActions?: React.ReactNode[];
};

export function WorkspaceNavigator({
  breadcrumbs = [],
  onNavigateBack,
  onNavigateForward,
  onOpenCurrentInNewTab,
  className,
  currentTitleEditor,
  rightActions,
}: WorkspaceNavigatorProps) {
  const router = useRouter();
  const { openTab } = useWorkspaceTabs();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isEditingTitle, setIsEditingTitle] = React.useState(false);
  const editableInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleCrumbClick = React.useCallback(
    (breadcrumb: WorkspaceBreadcrumb, index: number) => {
      if (index === breadcrumbs.length - 1 && !breadcrumb.href) {
        return;
      }
      const mode = breadcrumb.navigationMode ?? "in-page";
      if (mode === "tab" || mode === "new-tab") {
        const tabId = breadcrumb.tabId;
        if (!tabId) return;
        openTab({
          id: tabId,
          title: breadcrumb.label,
          closable: true,
          navigate: true,
        });
        return;
      }
      if (mode === "in-page" && breadcrumb.href) {
        router.push(breadcrumb.href, { scroll: false });
      }
    },
    [breadcrumbs.length, openTab, router]
  );

  const handleOpenCurrentInNewTab = React.useCallback(() => {
    if (onOpenCurrentInNewTab) {
      onOpenCurrentInNewTab();
      return;
    }
    const current = breadcrumbs[breadcrumbs.length - 1];
    if (current?.tabId) {
      openTab({
        id: current.tabId,
        title: current.label,
        closable: true,
        navigate: true,
      });
    }
  }, [breadcrumbs, onOpenCurrentInNewTab, openTab]);

  React.useEffect(() => {
    if (!currentTitleEditor) {
      setIsEditingTitle(false);
    }
  }, [currentTitleEditor]);

  React.useEffect(() => {
    if (isEditingTitle && editableInputRef.current) {
      editableInputRef.current.focus();
      editableInputRef.current.select();
    }
  }, [isEditingTitle]);

  const handleStartEditing = React.useCallback(() => {
    if (!currentTitleEditor?.disabled) {
      setIsEditingTitle(true);
    }
  }, [currentTitleEditor]);

  const stopEditing = React.useCallback(() => {
    setIsEditingTitle(false);
  }, []);

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft" && onNavigateBack) {
        event.preventDefault();
        onNavigateBack();
      }
      if (event.key === "ArrowRight" && onNavigateForward) {
        event.preventDefault();
        onNavigateForward();
      }
    },
    [onNavigateBack, onNavigateForward]
  );

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn("flex h-12 w-full items-center gap-3 bg-card px-6", className)}
    >
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onNavigateBack}
            disabled={!onNavigateBack}
            aria-label="Go back"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onNavigateForward}
            disabled={!onNavigateForward}
            aria-label="Go forward"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1">
          {breadcrumbs.length === 0 ? (
            <div className="flex w-full max-w-xs items-center gap-2">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-24" />
            </div>
          ) : (
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
              {breadcrumbs.map((breadcrumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                const renderEditable = isLast && currentTitleEditor;
                const crumbKey = breadcrumb.tabId ?? breadcrumb.href ?? breadcrumb.label ?? `crumb-${index}`;
                return (
                  <li key={`${crumbKey}-${index}`} className="flex items-center gap-1">
                    {renderEditable ? (
                      <div className="min-w-[160px]">
                        {isEditingTitle ? (
                          <Input
                            ref={editableInputRef}
                            value={currentTitleEditor.value}
                            onChange={(event) => currentTitleEditor.onChange(event.target.value)}
                            onBlur={() => {
                              currentTitleEditor.onBlur?.();
                              stopEditing();
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                currentTitleEditor.onBlur?.();
                                stopEditing();
                              }
                              if (event.key === "Escape") {
                                stopEditing();
                              }
                            }}
                            placeholder={currentTitleEditor.placeholder ?? "Untitled"}
                            disabled={currentTitleEditor.disabled}
                            className="h-8 w-full min-w-[160px] max-w-xs border-0 bg-transparent px-2 text-base font-semibold text-foreground shadow-none transition-colors focus-visible:ring-0 focus-visible:border-transparent focus-visible:bg-accent/30 hover:bg-accent/30 dark:bg-transparent"
                          />
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-8 min-w-[160px] max-w-xs justify-start px-2 text-base font-semibold text-foreground hover:bg-accent/30"
                            onClick={handleStartEditing}
                            disabled={currentTitleEditor.disabled}
                          >
                            <span className="truncate">
                              {currentTitleEditor.value || currentTitleEditor.placeholder || "Untitled"}
                            </span>
                          </Button>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isLast && !breadcrumb.href}
                        onClick={() => handleCrumbClick(breadcrumb, index)}
                        className={cn(
                          "rounded px-2 py-1 text-sm transition",
                          isLast
                            ? "font-medium text-foreground"
                            : "hover:bg-muted/70 hover:text-foreground"
                        )}
                        aria-current={isLast ? "page" : undefined}
                      >
                        {breadcrumb.label}
                      </button>
                    )}
                    {!isLast ? <span aria-hidden="true">›</span> : null}
                  </li>
                );
              })}
            </ol>
          )}
        </nav>
      </div>
      <div className="flex items-center gap-2">
        <SidebarTrigger className="h-8 w-8" />
        {rightActions?.map((action, index) => (
          <React.Fragment key={index}>{action}</React.Fragment>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={handleOpenCurrentInNewTab}
          disabled={!breadcrumbs.length}
          aria-label="Open current in new tab"
        >
          <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
