"use client";

import { useCallback } from "react";

import { useWorkspaceTabs } from "@/contexts/tabs-context";

type CreateRequirementPayload = {
  workspaceId?: string;
  projectId?: string | null;
  teamspaceTag?: string | null;
  requirementTitle?: string;
  requirementSummary?: string | null;
  requirementBody?: string | null;
  requirementStatus?: string;
  requirementPriority?: string;
  requirementDueDate?: string | Date | null;
  ownerUserId?: string | null;
};

type CreateRequirementOptions = {
  navigate?: boolean;
};

export function useRequirementActions() {
  const { openTab } = useWorkspaceTabs();

  const buildLocalRequirement = useCallback((payload: CreateRequirementPayload = {}) => {
    const generatedId = payload.requirementId ?? `local-${crypto.randomUUID()}`;
    return {
      requirementId: generatedId,
      requirementTitle: payload.requirementTitle ?? "Untitled requirement",
      requirementSummary: payload.requirementSummary ?? null,
      requirementStatus: (payload.requirementStatus ?? "DRAFT") as string,
      requirementPriority: (payload.requirementPriority ?? null) as string | null,
      requirementUpdatedAt: new Date().toISOString(),
      owner: null,
      __localOnly: true,
    };
  }, []);

  const createRequirement = useCallback(
    async (payload: CreateRequirementPayload = {}, options: CreateRequirementOptions = {}) => {
      try {
        const response = await fetch("/api/requirements", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to create requirement (status ${response.status})`);
        }

        const { requirement } = await response.json();
        const requirementId = requirement?.requirementId ?? requirement?.id;

        if (!requirementId) {
          throw new Error("Requirement response missing identifier");
        }

        openTab({
          id: `requirement-${requirementId}`,
          title: requirement?.requirementTitle ?? "Untitled",
          navigate: options.navigate !== false,
        });

        return requirement;
      } catch (error) {
        console.warn("Falling back to local requirement stub", error);
        if (options.navigate !== false) {
          // Skip opening a tab for local stubs until backend support is ready.
          options.navigate = false;
        }
        return buildLocalRequirement(payload);
      }
    },
    [buildLocalRequirement, openTab]
  );

  return {
    createRequirement,
  };
}
