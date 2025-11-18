"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Star, CircleArrowDown } from "lucide-react";

import { HOME_TAB_ID, MARKETPLACE_TAB_ID } from "@/components/workspace/workspace-tabs";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { marketplaceExtensions } from "@/data/marketplace";

export default function MarketplacePage() {
  const router = useRouter();
  const { ensureTab, activateTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    ensureTab(MARKETPLACE_TAB_ID, "Marketplace", false);
    activateTab(MARKETPLACE_TAB_ID);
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
          label: "Marketplace",
          navigationMode: "in-page",
          href: "/marketplace",
          tabId: MARKETPLACE_TAB_ID,
        },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [router, setNavigationState]);

  const marketplaceFilters = [
    { label: "All", value: "all" },
    { label: "Installed", value: "installed" },
    { label: "Top Rated", value: "top-rated" },
  ] as const;

  // Filter extensions
  const filteredExtensions = marketplaceExtensions.filter((ext) => {
    // Apply filter
    if (selectedFilter === "installed" && !ext.isInstalled) return false;
    if (selectedFilter === "top-rated" && ext.rating < 4.7) return false;

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        ext.name.toLowerCase().includes(query) ||
        ext.description.toLowerCase().includes(query)
      );
    }

    return true;
  });

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-card">
        <section className="flex w-full flex-col border border-border/60 bg-card/70">
          <header className="flex min-h-[4.5rem] flex-col gap-3 border-b border-border/60 px-6 py-3">
            <div className="flex items-center">
              <span className="text-sm font-semibold text-foreground">Marketplace</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {marketplaceFilters.map(({ label, value }) => (
                  <Button
                    key={value}
                    variant={selectedFilter === value ? "secondary" : "outline"}
                    size="sm"
                    className="h-7"
                    onClick={() => setSelectedFilter(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search extensions..."
                  className="pl-10 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </header>
          <ScrollArea className="flex-1">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredExtensions.map((extension) => (
                  <Card
                    key={extension.id}
                    className="flex flex-col border border-border/60 bg-card hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <CardHeader className="space-y-3 pb-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-12 w-12 flex-none items-center justify-center rounded-lg ${extension.iconPlaceholder}`}
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">
                            {extension.name}
                          </h3>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            <span className="text-sm text-muted-foreground">
                              {extension.rating}
                            </span>
                            <span className="text-sm text-muted-foreground/60 ml-1">
                              ({extension.userCount} users)
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-col flex-1 pb-4">
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {extension.description}
                      </p>
                      <div className="mt-auto">
                        {extension.isInstalled ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full gap-1.5"
                            disabled
                          >
                            <CircleArrowDown className="h-4 w-4" />
                            Installed
                          </Button>
                        ) : (
                          <Button size="sm" className="w-full gap-1.5">
                            <CircleArrowDown className="h-4 w-4" />
                            Install
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </ScrollArea>
        </section>
      </div>
  );
}
