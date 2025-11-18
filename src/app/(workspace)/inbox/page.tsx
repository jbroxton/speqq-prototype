"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { HOME_TAB_ID, INBOX_TAB_ID } from "@/components/workspace/workspace-tabs";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import { inboxItems } from "@/data/inbox";
import { cn } from "@/lib/utils";
import {
  AlarmClock,
  Bell,
  Ellipsis,
  Funnel,
  MoreHorizontal,
  SlidersHorizontal,
  Star,
  Trash2,
} from "lucide-react";

export default function InboxPage() {
  const router = useRouter();
  const { ensureTab, activateTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const [selectedItemId, setSelectedItemId] = useState<string>(inboxItems[0]?.id ?? "");
  const selectedItem = inboxItems.find((item) => item.id === selectedItemId) ?? inboxItems[0];

  useEffect(() => {
    ensureTab(INBOX_TAB_ID, "Inbox", false);
    activateTab(INBOX_TAB_ID);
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
          label: "Inbox",
          navigationMode: "in-page",
          href: "/inbox",
          tabId: INBOX_TAB_ID,
        },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [router, setNavigationState]);

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-card">
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          <section className="flex w-full flex-col border border-border/60 bg-card/70 md:w-80 md:border-r-0">
            <header className="flex min-h-[4.5rem] items-center justify-between border-b border-border/60 px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">Inbox</span>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Inbox options</span>
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Funnel className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Filter inbox</span>
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Configure inbox view</span>
                </Button>
              </div>
            </header>
            <ScrollArea className="flex-1">
              <div className="flex flex-col" role="listbox" aria-label="Inbox updates">
                {inboxItems.map((item) => {
                  const isActive = item.id === selectedItemId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedItemId(item.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition",
                        "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                        isActive ? "bg-muted/60" : "bg-transparent"
                      )}
                      role="option"
                      aria-selected={isActive}
                    >
                      <div className="relative">
                        <Avatar className="h-8 w-8">
                          <Image
                            src={item.avatar}
                            alt=""
                            width={32}
                            height={32}
                            className="h-full w-full object-cover"
                          />
                        </Avatar>
                        {(item.status === "New" || item.status === "Unread") && (
                          <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-blue-500" />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {item.title}
                          </span>
                          <span className="text-xs text-muted-foreground">{item.time}</span>
                        </div>
                        <span className="truncate text-xs text-muted-foreground">{item.preview}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </section>

          <section className="flex w-full flex-1 flex-col border border-border/60 bg-card/80">
            {selectedItem ? (
              <div className="flex flex-1 flex-col">
                <header className="flex min-h-[4.5rem] items-center justify-between gap-3 border-b border-border/60 px-6 py-2">
                  <span className="text-sm font-semibold text-foreground">{selectedItem.title}</span>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <Star className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Star update</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <Bell className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Notify me</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <AlarmClock className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Snooze update</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Remove update</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <Ellipsis className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">More actions</span>
                    </Button>
                  </div>
                </header>
                <ScrollArea className="flex-1">
                  <div className="flex flex-col gap-4 px-6 py-6 text-sm text-muted-foreground">
                    <p>
                      We&apos;re working through final design polish. Expect a new build tomorrow with
                      the latest feedback addressed.
                    </p>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Summary</h3>
                      <ul className="mt-2 list-disc space-y-2 pl-5">
                        <li>Visual QA almost complete; waiting on animation specs.</li>
                        <li>Copy edits from Product Marketing applied.</li>
                        <li>Pending stakeholder approval before we lock scope.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Next steps</h3>
                      <ol className="mt-2 list-decimal space-y-2 pl-5">
                        <li>Sync with engineering to ensure rollout checklist is tracked.</li>
                        <li>Prepare launch comms draft for Monday review.</li>
                        <li>Schedule design demo for cross-team sign-off.</li>
                      </ol>
                    </div>
                  </div>
                </ScrollArea>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Select an update to view details.
              </div>
            )}
          </section>
        </div>
      </div>
  );
}
