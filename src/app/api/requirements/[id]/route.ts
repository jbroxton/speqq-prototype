import { NextResponse } from "next/server";

import {
  Prisma,
  RequirementPriority,
  RequirementStatus,
  WorkspaceRole,
} from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRequirement, updateRequirement } from "@/lib/data/requirements";

function parseRequirementStatus(
  value: string | null | undefined
): RequirementStatus | undefined {
  if (!value) return undefined;
  return RequirementStatus[value as keyof typeof RequirementStatus];
}

function parseRequirementPriority(
  value: string | null | undefined
): RequirementPriority | undefined {
  if (!value) return undefined;
  return RequirementPriority[value as keyof typeof RequirementPriority];
}

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const requirement = await getRequirement(id);
    if (!requirement) {
      return NextResponse.json(
        { error: "Requirement not found" },
        { status: 404 }
      );
    }
    if (!requirement.workspaceId) {
      return NextResponse.json(
        { error: "Requirement missing workspace context" },
        { status: 400 }
      );
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: requirement.workspaceId,
          userId: session.user.id,
        },
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    return NextResponse.json({ requirement });
  } catch (error) {
    console.error("Failed to fetch requirement", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to fetch requirement",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const body = await request.json().catch(() => ({}));
    const existing = await getRequirement(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Requirement not found" },
        { status: 404 }
      );
    }

    if (!existing.workspaceId) {
      return NextResponse.json(
        { error: "Requirement missing workspace context" },
        { status: 400 }
      );
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: existing.workspaceId,
          userId: session.user.id,
        },
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    if (membership.role === WorkspaceRole.WORKSPACE_VIEWER) {
      return NextResponse.json(
        { error: "insufficient role" },
        { status: 403 }
      );
    }

    const requirement = await updateRequirement(id, {
      requirementTitle: body.requirementTitle ?? body.title,
      requirementSummary: body.requirementSummary ?? body.summary,
      requirementBody: body.requirementBody ?? body.body,
      requirementStatus:
        parseRequirementStatus(body.requirementStatus ?? body.status) ?? undefined,
      requirementPriority: parseRequirementPriority(
        body.requirementPriority ?? body.priority
      ),
      requirementDueDate: body.requirementDueDate ?? body.dueDate,
      projectId: body.projectId ?? body.project_id,
      teamspaceTag: body.teamspaceTag ?? body.teamspace,
      ownerUserId: body.ownerUserId ?? body.ownerId,
    });
    return NextResponse.json({ requirement });
  } catch (error) {
    console.error("Failed to update requirement", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to update requirement",
      },
      { status: 500 }
    );
  }
}
