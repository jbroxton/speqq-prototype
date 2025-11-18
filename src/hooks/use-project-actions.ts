"use client";

import { useCallback } from "react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";

type CreateProjectPayload = {
  workspaceId: string;
  projectName?: string;
  projectDescription?: string | null;
  projectStatus?: string | null;
  projectPriority?: string | null;
  teamspaceTag?: string | null;
  leadUserId?: string | null;
  projectDueDate?: Date | string | null;
};

export function useProjectActions() {
  const { openTab } = useWorkspaceTabs();

  const createProject = useCallback(
    async (payload: CreateProjectPayload) => {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to create project");
      }

      const { project } = await response.json();
      const projectId = project?.projectId ?? `project-${crypto.randomUUID()}`;

      openTab({
        id: `project-${projectId}`,
        title: project?.projectName ?? "Untitled",
        closable: true,
        navigate: true,
      });

      return project;
    },
    [openTab]
  );

  return {
    createProject,
  };
}
