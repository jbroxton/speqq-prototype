"use client";

import { useEffect, useMemo, useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { HOME_TAB_ID } from "@/components/workspace/workspace-tabs";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { KeyMetrics, type MetricCardData } from "@/components/workspace/dashboard/key-metrics";
import { PinnedItemsTable } from "@/components/workspace/pinned-items-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCurrentUser } from "@/contexts/current-user-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  Search,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import { useRequirementActions } from "@/hooks/use-requirement-actions";
import { ResourceIcon } from "@/components/workspace/resource-icon";
import type { ResourceType } from "@/data/resource-types";

export default function HomePage() {
  const router = useRouter();
  const { activateTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();
  const currentUser = useCurrentUser();
  const { createRequirement } = useRequirementActions();
  const [isCreatingRequirement, setIsCreatingRequirement] = useState(false);

  useEffect(() => {
    activateTab(HOME_TAB_ID);
  }, [activateTab]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        {
          label: "Workspace",
          navigationMode: "tab",
          tabId: HOME_TAB_ID,
        },
        {
          label: "Home",
          navigationMode: "in-page",
          href: "/home",
          tabId: HOME_TAB_ID,
        },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [router, setNavigationState]);

  const greeting = useMemo(() => {
    const firstName = currentUser?.userFirstName?.trim();
    if (!firstName) {
      return "Welcome home";
    }
    return `Welcome home, ${firstName}`;
  }, [currentUser?.userFirstName]);

  const handleQuickCreateRequirement = useCallback(async () => {
    setIsCreatingRequirement(true);
    try {
      await createRequirement();
    } catch (error) {
      console.error("Unable to create requirement", error);
    } finally {
      setIsCreatingRequirement(false);
    }
  }, [createRequirement]);

  const metricFilters = ["7d", "30d", "Quarter", "Year"] as const;
  const productMetrics: MetricCardData[] = [
    {
      id: "dau",
      title: "Daily active users",
      value: "599K users",
      change: "+24%",
      positive: true,
      data: [
        { period: "January", value: 186 },
        { period: "February", value: 305 },
        { period: "March", value: 237 },
        { period: "April", value: 173 },
        { period: "May", value: 209 },
        { period: "June", value: 214 },
      ],
    },
    {
      id: "mau",
      title: "Monthly active users",
      value: "1.8M users",
      change: "+12%",
      positive: true,
      data: [
        { period: "January", value: 420 },
        { period: "February", value: 455 },
        { period: "March", value: 468 },
        { period: "April", value: 502 },
        { period: "May", value: 530 },
        { period: "June", value: 545 },
      ],
    },
    {
      id: "churn",
      title: "Churn rate",
      value: "3.2%",
      change: "-0.8%",
      positive: false,
      data: [
        { period: "January", value: 5.2 },
        { period: "February", value: 4.7 },
        { period: "March", value: 4.1 },
        { period: "April", value: 3.6 },
        { period: "May", value: 3.4 },
        { period: "June", value: 3.2 },
      ],
    },
    {
      id: "new-users",
      title: "New users",
      value: "42K users",
      change: "+18%",
      positive: true,
      data: [
        { period: "January", value: 24 },
        { period: "February", value: 30 },
        { period: "March", value: 32 },
        { period: "April", value: 34 },
        { period: "May", value: 38 },
        { period: "June", value: 42 },
      ],
    },
    {
      id: "revenue",
      title: "Revenue",
      value: "$210K",
      change: "+9%",
      positive: true,
      data: [
        { period: "January", value: 150 },
        { period: "February", value: 162 },
        { period: "March", value: 170 },
        { period: "April", value: 185 },
        { period: "May", value: 198 },
        { period: "June", value: 210 },
      ],
    },
  ];

  type QuickAction = {
    label: string;
    resourceType: ResourceType;
    onClick?: () => void;
    disabled?: boolean;
  };

  const quickActions: QuickAction[] = [
    {
      label: "Requirements",
      resourceType: "requirement",
      onClick: handleQuickCreateRequirement,
      disabled: isCreatingRequirement,
    },
    { label: "Roadmap", resourceType: "roadmap" },
    { label: "Initiative", resourceType: "initiative" },
    { label: "Launch", resourceType: "launch" },
  ];

  type HomeFilter = {
    label: string;
    count: number;
    resourceType?: ResourceType;
    icon?: typeof FileText;
    color?: string;
  };

  const homeFilters: HomeFilter[] = [
    { label: "All", count: 6, icon: FileText, color: "bg-slate-500" },
    { label: "Requirements", count: 2, resourceType: "requirement" },
    { label: "Roadmaps", count: 2, resourceType: "roadmap" },
    { label: "Initiatives", count: 1, resourceType: "initiative" },
    { label: "Launches", count: 1, resourceType: "launch" },
  ];

  return (
    <div className="flex flex-1 min-h-0 flex-col px-6 pt-6 pb-6 overflow-hidden bg-card">
        <section className="flex flex-col items-center gap-4 text-center">
          <div className="w-full">
            <h1 className="text-2xl font-semibold text-foreground">{greeting}</h1>
          </div>
          <div className="relative w-full max-w-2xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Ask or search Speqq"
              className="pl-10 pr-24 text-center"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickActions.map(({ label, resourceType, onClick, disabled }) => (
              <Button
                key={label}
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={onClick}
                disabled={Boolean(disabled)}
              >
                <ResourceIcon type={resourceType} size="xs" aria-hidden="true" />
                <span>{label}</span>
              </Button>
            ))}
          </div>
        </section>

        <div className="mt-6">
          <KeyMetrics filters={metricFilters} metrics={productMetrics} />
        </div>

        <div className="mt-6 flex-1 overflow-hidden">
          <Card className="flex h-full min-h-0 flex-col gap-0 bg-card">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base font-semibold">Pinned</CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">Filter</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {homeFilters.map(({ label, count, resourceType, icon: Icon, color }) => (
                        <DropdownMenuItem key={label} className="gap-2">
                          {resourceType ? (
                            <ResourceIcon type={resourceType} size="xs" aria-hidden="true" />
                          ) : (
                            <div className={`flex h-5 w-5 items-center justify-center rounded ${color ?? "bg-muted"}`}>
                              {Icon ? <Icon className="h-3 w-3 text-white" aria-hidden="true" /> : null}
                            </div>
                          )}
                          <span>{label}</span>
                          <Badge
                            variant="secondary"
                            className="ml-auto h-5 min-w-[1.25rem] justify-center px-1.5 text-xs"
                          >
                            {count}
                          </Badge>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button variant="outline" size="icon">
                    <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Sort</span>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 min-h-0 overflow-auto px-6 pb-3 pt-0">
              <PinnedItemsTable />
            </CardContent>
          </Card>
        </div>
      </div>
  );
}
