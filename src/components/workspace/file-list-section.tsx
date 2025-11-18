"use client";

import * as React from "react";
import { Plus, ChevronDown, ArrowUpDown, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import type { ResourceType } from "@/data/resource-types";

type CreateOption = {
  label: string;
  value: string;
  resourceType?: ResourceType;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  color?: string;
};

type FileListSectionProps = {
  title?: string;
  filters?: { label: string; value: string }[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  createOptions: CreateOption[];
  onCreate: (value: string) => void;
  creating?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  toolbarRight?: React.ReactNode;
  children: React.ReactNode;
  emptyState?: React.ReactNode;
  showEmptyState?: boolean;
};

export function FileListSection({
  title,
  filters,
  activeFilter,
  onFilterChange,
  createOptions,
  onCreate,
  creating = false,
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  toolbarRight,
  children,
  emptyState,
  showEmptyState = false,
}: FileListSectionProps) {
  return (
    <section className="flex w-full flex-1 flex-col px-6">
      <header className="flex min-h-[4.5rem] flex-col gap-3 py-3">
        {title ? <h2 className="text-lg font-semibold">{title}</h2> : null}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="h-7 gap-1.5" disabled={creating}>
                  <Plus className="h-3.5 w-3.5" />
                  New
                  <ChevronDown className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {createOptions.map(({ label, value, resourceType, icon: Icon, color }) => (
                  <DropdownMenuItem
                    key={value}
                    onClick={() => onCreate(value)}
                    disabled={creating}
                    className="gap-2"
                  >
                    {resourceType ? (
                      <ResourceIcon type={resourceType} size="sm" />
                    ) : Icon ? (
                      <div className={cn("flex h-5 w-5 items-center justify-center rounded", color)}>
                        <Icon className="h-3 w-3 text-white" aria-hidden="true" />
                      </div>
                    ) : null}
                    <span>{label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {filters?.map(({ label, value }) => (
              <Button
                key={value}
                variant={activeFilter === value ? "secondary" : "outline"}
                size="sm"
                className="h-7"
                onClick={() => onFilterChange?.(value)}
              >
                {label}
              </Button>
            ))}
            <Button variant="outline" size="icon" className="h-7 w-7">
              <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Sort</span>
            </Button>
            {toolbarRight}
          </div>
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(event) => onSearchChange?.(event.target.value)}
              className="h-9 pl-9"
            />
          </div>
        </div>
      </header>
      <ScrollArea className="flex-1">
        {showEmptyState && emptyState ? (
          <div className="space-y-6">{emptyState}</div>
        ) : (
          <div className="space-y-6">{children}</div>
        )}
      </ScrollArea>
    </section>
  );
}
