"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";

import { FilePropertiesProvider, type FileOwnerOption } from "@/contexts/file-properties-context";

type ProjectPageWrapperProps = {
  children: ReactNode;
  projectId?: string;
};

export function ProjectPageWrapper({ children, projectId }: ProjectPageWrapperProps) {
  const params = useParams();
  const effectiveProjectId = projectId ?? (params?.id as string | undefined);

  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [status, setStatus] = useState("PLANNED");
  const [priority, setPriority] = useState("MEDIUM");
  const [lead, setLead] = useState("unassigned");
  const [dueDate, setDueDate] = useState("");
  const [team, setTeam] = useState("");
  const [description, setDescription] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [ownerOptions, setOwnerOptions] = useState<FileOwnerOption[]>([]);

  const version = "1.0";

  useEffect(() => {
    if (!effectiveProjectId) return;
    let isCurrent = true;

    async function loadProject() {
      try {
        const response = await fetch(`/api/projects/${effectiveProjectId}`);
        if (!response.ok) {
          throw new Error("Failed to load project properties");
        }
        const data = await response.json();
        if (!isCurrent || !data.project) return;
        const project = data.project;
        setWorkspaceId(project.workspaceId ?? null);
        setStatus(project.projectStatus ?? "PLANNED");
        setPriority(project.projectPriority ?? "MEDIUM");
        setLead(project.leadUserId ?? "unassigned");
        setDueDate(project.projectDueDate ?? "");
        setTeam(project.teamspaceTag ?? "");
        setDescription(project.projectDescription ?? "");
      } catch (error) {
        console.error("Failed to hydrate project properties", error);
      }
    }

    void loadProject();
    return () => {
      isCurrent = false;
    };
  }, [effectiveProjectId]);

  useEffect(() => {
    if (!workspaceId) return;
    let isCurrent = true;

    async function loadMembers() {
      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/members`);
        if (!response.ok) {
          throw new Error("Failed to load members");
        }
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
        console.error("Failed to load workspace members", error);
      }
    }

    void loadMembers();
    return () => {
      isCurrent = false;
    };
  }, [workspaceId]);

  const patchProject = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!effectiveProjectId) return;
      try {
        await fetch(`/api/projects/${effectiveProjectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch (error) {
        console.error("Failed to update project", error);
      }
    },
    [effectiveProjectId]
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      setStatus(value);
      void patchProject({ projectStatus: value });
    },
    [patchProject]
  );

  const handlePriorityChange = useCallback(
    (value: string) => {
      setPriority(value);
      void patchProject({ projectPriority: value });
    },
    [patchProject]
  );

  const handleLeadChange = useCallback(
    (value: string) => {
      setLead(value);
      void patchProject({ leadUserId: value || null });
    },
    [patchProject]
  );

  const handleDueDateChange = useCallback(
    (value: string) => {
      setDueDate(value);
      void patchProject({ projectDueDate: value || null });
    },
    [patchProject]
  );

  const handleTeamChange = useCallback(
    (value: string) => {
      setTeam(value);
      void patchProject({ teamspaceTag: value });
    },
    [patchProject]
  );

  const handleDescriptionChange = useCallback(
    (value: string) => {
      setDescription(value);
      void patchProject({ projectDescription: value });
    },
    [patchProject]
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
