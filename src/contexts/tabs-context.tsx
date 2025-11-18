"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import {
  HOME_TAB_ID,
  INBOX_TAB_ID,
  MARKETPLACE_TAB_ID,
  AI_TAB_ID,
  FILES_TAB_ID,
  PROJECTS_TAB_ID,
  type WorkspaceTab,
} from "@/components/workspace/workspace-tabs";

type WorkspaceTabsContextValue = {
  tabs: WorkspaceTab[];
  activeTabId: string;
  ensureTab: (tabId: string, title: string, closable?: boolean) => void;
  activateTab: (tabId: string) => void;
  openTab: (options: { id: string; title?: string; closable?: boolean; navigate?: boolean }) => void;
  openNewTab: () => void;
  closeTab: (tabId: string) => void;
  handleTabChange: (tabId: string) => void;
};

const INITIAL_TABS: WorkspaceTab[] = [
  {
    id: HOME_TAB_ID,
    title: "Home",
    closable: false,
  },
];

const TabsContext = React.createContext<WorkspaceTabsContextValue | undefined>(undefined);

export function TabsProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [tabs, setTabs] = React.useState<WorkspaceTab[]>(INITIAL_TABS);
  const [activeTabId, setActiveTabId] = React.useState<string>(HOME_TAB_ID);
  const tabCounterRef = React.useRef<number>(INITIAL_TABS.length);

  const navigateToTabId = React.useCallback(
    (tabId: string): boolean => {
      if (tabId === HOME_TAB_ID) {
        router.push("/home");
        return true;
      }
      if (tabId === INBOX_TAB_ID) {
        router.push("/inbox");
        return true;
      }
      if (tabId === MARKETPLACE_TAB_ID) {
        router.push("/marketplace");
        return true;
      }
      if (tabId === AI_TAB_ID) {
        router.push("/ai");
        return true;
      }
      if (tabId === FILES_TAB_ID) {
        router.push("/files");
        return true;
      }
      if (tabId === PROJECTS_TAB_ID) {
        router.push("/projects");
        return true;
      }
      if (tabId.startsWith("file-")) {
        const id = tabId.replace("file-", "");
        router.push(`/files/${id}`);
        return true;
      }
      if (tabId.startsWith("requirement-")) {
        const id = tabId.replace("requirement-", "");
        router.push(`/files/r/${id}`);
        return true;
      }
      if (tabId.startsWith("project-")) {
        const id = tabId.replace("project-", "");
        router.push(`/files/p/${id}`);
        return true;
      }
      if (tabId.startsWith("roadmap-")) {
        const id = tabId.replace("roadmap-", "");
        router.push(`/files/rm/${id}`);
        return true;
      }
      return false;
    },
    [router]
  );

  const ensureTab = React.useCallback((tabId: string, title: string, closable: boolean = false) => {
    setTabs((prev) => {
      const existing = prev.find((tab) => tab.id === tabId);
      if (existing) {
        if (existing.title === title && existing.closable === closable) {
          return prev;
        }
        return prev.map((tab) =>
          tab.id === tabId
            ? {
                ...tab,
                title,
                closable,
              }
            : tab
        );
      }
      return [...prev, { id: tabId, title, closable }];
    });
  }, []);

  const activateTab = React.useCallback((tabId: string) => {
    setActiveTabId(tabId);
  }, []);

  const openTab = React.useCallback(
    ({ id, title, closable = true, navigate = true }: { id: string; title?: string; closable?: boolean; navigate?: boolean }) => {
      const tabTitle = title ?? id;
      ensureTab(id, tabTitle, closable);
      setActiveTabId(id);
      if (navigate) {
        navigateToTabId(id);
      }
    },
    [ensureTab, navigateToTabId]
  );

  const openNewTab = React.useCallback(() => {
    tabCounterRef.current += 1;
    const nextIndex = tabCounterRef.current;
    const newTabId = `tab-${nextIndex}`;
    const newTitle = `Tab ${nextIndex}`;

    setTabs((prev) => {
      if (prev.some((tab) => tab.id === newTabId)) {
        return prev;
      }
      return [
        ...prev,
        {
          id: newTabId,
          title: newTitle,
          closable: true,
        },
      ];
    });

    setActiveTabId(newTabId);
  }, []);

  const closeTab = React.useCallback(
    (tabId: string) => {
      let nextActiveId: string | null = null;

      setTabs((prev) => {
        const tabToClose = prev.find((tab) => tab.id === tabId);
        if (!tabToClose?.closable) {
          return prev;
        }

        const index = prev.findIndex((tab) => tab.id === tabId);
        if (index === -1) {
          return prev;
        }

        const nextTabs = prev.filter((tab) => tab.id !== tabId);

        if (activeTabId === tabId) {
          nextActiveId = nextTabs[Math.max(index - 1, 0)]?.id ?? HOME_TAB_ID;
        }

        return nextTabs;
      });

      if (nextActiveId) {
        setActiveTabId(nextActiveId);
        navigateToTabId(nextActiveId);
      }
    },
    [activeTabId, navigateToTabId]
  );

  const handleTabChange = React.useCallback(
    (tabId: string) => {
      const handled = navigateToTabId(tabId);
      setActiveTabId(tabId);
      if (!handled) {
        // No route change required; state update maintains active tab.
      }
    },
    [navigateToTabId]
  );

  const value = React.useMemo(
    () => ({
      tabs,
      activeTabId,
      ensureTab,
      activateTab,
      openTab,
      openNewTab,
      closeTab,
      handleTabChange,
    }),
    [tabs, activeTabId, ensureTab, activateTab, openTab, openNewTab, closeTab, handleTabChange]
  );

  return <TabsContext.Provider value={value}>{children}</TabsContext.Provider>;
}

export function useTabs(): WorkspaceTabsContextValue {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error("useTabs must be used within a TabsProvider");
  }
  return context;
}

export const useWorkspaceTabs = useTabs;
