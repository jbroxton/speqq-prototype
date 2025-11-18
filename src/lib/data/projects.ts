import type { Project, Requirement, User } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type ProjectInput = {
  projectId: string;
  workspaceId: string;
  teamspaceTag?: string | null;
  projectName?: string;
  projectDescription?: string | null;
  projectStatus?: string | null;
  projectPriority?: string | null;
  leadUserId?: string | null;
  projectDueDate?: Date | string | null;
};

type ProjectRecord = Project & {
  lead: User | null;
  requirements: Requirement[];
};

function normalizeDate(value?: Date | string | null) {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

export async function listProjects(workspaceId: string): Promise<ProjectRecord[]> {
  return prisma.project.findMany({
    where: { workspaceId },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      lead: true,
      requirements: {
        select: {
          requirementId: true,
          requirementTitle: true,
          requirementStatus: true,
          requirementPriority: true,
          requirementUpdatedAt: true,
        },
        orderBy: [{ requirementUpdatedAt: "desc" }],
      },
    },
  });
}

export async function getProject(projectId: string): Promise<ProjectRecord | null> {
  if (!projectId) return null;

  return prisma.project.findUnique({
    where: { projectId },
    include: {
      lead: true,
      requirements: {
        orderBy: [{ requirementUpdatedAt: "desc" }],
      },
    },
  });
}

export async function createProject(data: ProjectInput): Promise<ProjectRecord> {
  const {
    projectId,
    workspaceId,
    teamspaceTag,
    projectName,
    projectDescription,
    projectStatus,
    projectPriority,
    leadUserId,
    projectDueDate,
  } = data;

  if (!workspaceId) {
    throw new Error("workspaceId is required to create a project");
  }

  return prisma.project.create({
    data: {
      projectId,
      workspaceId,
      teamspaceTag: teamspaceTag ?? null,
      projectName: projectName ?? "Untitled Project",
      projectDescription: projectDescription ?? null,
      projectStatus: projectStatus ?? "PLANNED",
      projectPriority: projectPriority ?? "MEDIUM",
      leadUserId: leadUserId ?? null,
      projectDueDate: normalizeDate(projectDueDate),
    },
    include: {
      lead: true,
      requirements: true,
    },
  });
}

export async function updateProject(
  projectId: string,
  data: Partial<ProjectInput>
): Promise<ProjectRecord> {
  if (!projectId) {
    throw new Error("projectId is required to update project");
  }

  const {
    teamspaceTag,
    projectName,
    projectDescription,
    projectStatus,
    projectPriority,
    leadUserId,
    projectDueDate,
  } = data;

  return prisma.project.update({
    where: { projectId },
    data: {
      teamspaceTag,
      projectName,
      projectDescription,
      projectStatus,
      projectPriority,
      leadUserId,
      projectDueDate: projectDueDate !== undefined ? normalizeDate(projectDueDate) : undefined,
    },
    include: {
      lead: true,
      requirements: true,
    },
  });
}

export async function deleteProject(projectId: string) {
  if (!projectId) {
    return;
  }

  await prisma.project.delete({
    where: { projectId },
  });
}
