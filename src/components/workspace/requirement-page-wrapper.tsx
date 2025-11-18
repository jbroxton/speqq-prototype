"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";

import { FilePropertiesProvider, type FileOwnerOption } from "@/contexts/file-properties-context";

type RequirementPageWrapperProps = {
  children: ReactNode;
  requirementId?: string;
};

export function RequirementPageWrapper({ children, requirementId }: RequirementPageWrapperProps) {
  const params = useParams();
  const effectiveRequirementId = requirementId ?? (params?.id as string | undefined);

  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "IN_REVIEW" | "APPROVED" | "ARCHIVED">("DRAFT");
  const [priority, setPriority] = useState("MEDIUM");
  const [lead, setLead] = useState("unassigned");
  const [dueDate, setDueDate] = useState("");
  const [team, setTeam] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [ownerOptions, setOwnerOptions] = useState<FileOwnerOption[]>([]);
  const version = "1.0";

  useEffect(() => {
    if (!effectiveRequirementId) return;
    let isCurrent = true;

    async function fetchRequirement() {
      try {
        const response = await fetch(`/api/requirements/${effectiveRequirementId}`);
        if (!response.ok) return;
        const data = await response.json();
        if (!isCurrent || !data.requirement) return;
        const requirement = data.requirement;
        setWorkspaceId(requirement.workspaceId ?? null);
        setDescription(requirement.requirementSummary ?? "");
        setStatus(requirement.requirementStatus ?? "DRAFT");
        setPriority(requirement.requirementPriority ?? "MEDIUM");
        setLead(requirement.ownerUserId ?? "unassigned");
        setDueDate(requirement.requirementDueDate ?? "");
        setTeam(requirement.teamspaceTag ?? "");
      } catch (error) {
        console.error("Failed to fetch requirement for sidebar", error);
      }
    }

    void fetchRequirement();
    return () => {
      isCurrent = false;
    };
  }, [effectiveRequirementId]);

  useEffect(() => {
    if (!workspaceId) return;
    let isCurrent = true;

    async function loadMembers() {
      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/members`);
        if (!response.ok) return;
        const data = await response.json();
        if (!isCurrent) return;
        type ApiMember = {
          userId: string;
          userFirstName?: string | null;
          userLastName?: string | null;
          userEmail: string;
          userAvatarUrl?: string | null;
        };
        const membersData: ApiMember[] = Array.isArray(data.members) ? data.members : [];
        const options: FileOwnerOption[] = membersData.map((member) => ({
          id: member.userId,
          name: `${member.userFirstName ?? ""} ${member.userLastName ?? ""}`.trim() || member.userEmail,
          email: member.userEmail,
          avatarUrl: member.userAvatarUrl ?? null,
        }));
        setOwnerOptions(options);
      } catch (error) {
        console.error("Failed to fetch workspace members", error);
      }
    }

    void loadMembers();
    return () => {
      isCurrent = false;
    };
  }, [workspaceId]);

  const patchRequirement = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!effectiveRequirementId) return;
      try {
        await fetch(`/api/requirements/${effectiveRequirementId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch (error) {
        console.error("Failed to update requirement", error);
      }
    },
    [effectiveRequirementId]
  );

  const handleDescriptionChange = useCallback(
    (value: string) => {
      setDescription(value);
      void patchRequirement({ requirementSummary: value });
    },
    [patchRequirement]
  );

  const handleStatusChange = useCallback(
    (value: "DRAFT" | "IN_REVIEW" | "APPROVED" | "ARCHIVED") => {
      setStatus(value);
      void patchRequirement({ requirementStatus: value });
    },
    [patchRequirement]
  );

  const handlePriorityChange = useCallback(
    (value: string) => {
      setPriority(value);
      void patchRequirement({ requirementPriority: value });
    },
    [patchRequirement]
  );

  const handleLeadChange = useCallback(
    (value: string) => {
      setLead(value);
      void patchRequirement({ ownerUserId: value || null });
    },
    [patchRequirement]
  );

  const handleDueDateChange = useCallback(
    (value: string) => {
      setDueDate(value);
      void patchRequirement({ requirementDueDate: value || null });
    },
    [patchRequirement]
  );

  const handleTeamChange = useCallback(
    (value: string) => {
      setTeam(value);
      void patchRequirement({ teamspaceTag: value });
    },
    [patchRequirement]
  );

  const providerValue = useMemo(
    () => ({
      status,
      priority,
      lead,
      dueDate,
      team,
      version,
      description,
      statusNote,
      workspaceId,
      ownerOptions,
      onStatusChange: handleStatusChange,
      onPriorityChange: handlePriorityChange,
      onLeadChange: handleLeadChange,
      onDueDateChange: handleDueDateChange,
      onTeamChange: handleTeamChange,
      onVersionChange: undefined,
      onDescriptionChange: handleDescriptionChange,
      onStatusNoteChange: setStatusNote,
    }),
    [
      description,
      dueDate,
      handleDescriptionChange,
      handleDueDateChange,
      handleLeadChange,
      handlePriorityChange,
      handleStatusChange,
      handleTeamChange,
      lead,
      ownerOptions,
      priority,
      status,
      statusNote,
      team,
      version,
      workspaceId,
    ]
  );

  return <FilePropertiesProvider value={providerValue}>{children}</FilePropertiesProvider>;
}
