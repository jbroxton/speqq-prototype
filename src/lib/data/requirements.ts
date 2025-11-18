import { RequirementPriority, RequirementStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type RequirementInput = {
  requirementId: string;
  workspaceId: string;
  projectId?: string | null;
  teamspaceTag?: string | null;
  requirementTitle?: string;
  requirementSummary?: string | null;
  requirementBody?: string | null;
  requirementStatus?: RequirementStatus;
  requirementPriority?: RequirementPriority | null;
  requirementDueDate?: Date | string | null;
  ownerUserId?: string | null;
};

export type RequirementFilters = {
  workspaceId: string;
  projectId?: string | null;
  status?: RequirementStatus | null;
  teamspaceTag?: string | null;
};

function normalizeDate(value?: Date | string | null) {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

export async function listRequirements(filters: RequirementFilters) {
  const where: Record<string, unknown> = {
    workspaceId: filters.workspaceId,
  };

  if (filters.projectId) {
    where.projectId = filters.projectId;
  }

  if (filters.status) {
    where.requirementStatus = filters.status;
  }

  if (filters.teamspaceTag) {
    where.teamspaceTag = filters.teamspaceTag;
  }

  return prisma.requirement.findMany({
    where,
    orderBy: [{ requirementUpdatedAt: "desc" }],
    include: {
      owner: true,
      project: true,
    },
  });
}

export async function getRequirement(
  requirementId: string
): Promise<RequirementRecord | null> {
  if (!requirementId) {
    return null;
  }

  return prisma.requirement.findUnique({
    where: { requirementId },
    include: {
      owner: true,
      project: true,
    },
  });
}

export async function createRequirement(data: RequirementInput) {
  const {
    requirementId,
    workspaceId,
    projectId,
    teamspaceTag,
    requirementTitle,
    requirementSummary,
    requirementBody,
    requirementStatus,
    requirementPriority,
    requirementDueDate,
    ownerUserId,
  } = data;

  if (!workspaceId) {
    throw new Error("workspaceId is required to create a requirement");
  }

  return prisma.requirement.create({
    data: {
      requirementId,
      workspaceId,
      projectId: projectId ?? null,
      teamspaceTag: teamspaceTag ?? null,
      requirementTitle: requirementTitle ?? "Untitled",
      requirementSummary: requirementSummary ?? null,
      requirementBody: requirementBody ?? null,
      requirementStatus: requirementStatus ?? RequirementStatus.DRAFT,
      requirementPriority: requirementPriority ?? RequirementPriority.MEDIUM,
      requirementDueDate: normalizeDate(requirementDueDate),
      ownerUserId: ownerUserId ?? null,
    },
    include: {
      owner: true,
      project: true,
    },
  });
}

export async function updateRequirement(
  requirementId: string,
  data: Partial<RequirementInput>
) {
  if (!requirementId) {
    throw new Error("Requirement ID is required to update");
  }

  const {
    requirementTitle,
    requirementSummary,
    requirementBody,
    requirementStatus,
    requirementPriority,
    requirementDueDate,
    projectId,
    teamspaceTag,
    ownerUserId,
  } = data;

  return prisma.requirement.update({
    where: { requirementId },
    data: {
      requirementTitle,
      requirementSummary,
      requirementBody,
      requirementStatus,
      requirementPriority,
      requirementDueDate: requirementDueDate !== undefined ? normalizeDate(requirementDueDate) : undefined,
      projectId,
      teamspaceTag,
      ownerUserId,
    },
    include: {
      owner: true,
      project: true,
    },
  });
}

export async function deleteRequirement(requirementId: string) {
  if (!requirementId) {
    return;
  }

  await prisma.requirement.delete({
    where: { requirementId },
  });
}

export function toRequirementDisplay(requirement: RequirementRecord) {
  const title = requirement.requirementTitle?.trim() || "Untitled";

  return {
    ...requirement,
    requirementTitle: title,
  };
}

export type RequirementRecord = Awaited<ReturnType<typeof listRequirements>>[number];
