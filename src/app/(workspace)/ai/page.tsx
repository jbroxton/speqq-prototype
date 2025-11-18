"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID, AI_TAB_ID } from "@/components/workspace/workspace-tabs";
import { AIChatbot } from "@/components/ui/shadcn-io/ai/chatbot";

export default function AIPage() {
  const router = useRouter();
  const { ensureTab, activateTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  useEffect(() => {
    ensureTab(AI_TAB_ID, "AI", false);
    activateTab(AI_TAB_ID);
  }, [activateTab, ensureTab]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "AI", navigationMode: "in-page", href: "/ai", tabId: AI_TAB_ID },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [router, setNavigationState]);

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-card px-6 lg:px-48">
      <div className="mx-auto flex w-full max-w-4xl flex-1">
        <AIChatbot className="flex-1" />
      </div>
    </div>
  );
}
