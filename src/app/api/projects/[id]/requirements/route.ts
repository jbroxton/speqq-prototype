import { NextResponse } from "next/server";

import { Prisma, RequirementPriority, RequirementStatus, WorkspaceRole } from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRequirement, listRequirements } from "@/lib/data/requirements";
import { getProject } from "@/lib/data/projects";
import { getDefaultRequirementOwnerId } from "@/lib/data/users";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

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

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const project = await getProject(id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: project.workspaceId,
          userId: session.user.id,
        },
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const requirements = await listRequirements({
      workspaceId: project.workspaceId,
      projectId: project.projectId,
    });

    return NextResponse.json({ requirements });
  } catch (error) {
    console.error("Failed to list project requirements", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load project requirements",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const project = await getProject(id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: project.workspaceId,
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

    const body = await request.json().catch(() => ({}));
    const requirementId =
      body.requirementId ?? body.id ?? `req-${crypto.randomUUID()}`;
    const ownerUserId =
      body.ownerUserId ??
      body.ownerId ??
      (await getDefaultRequirementOwnerId());

    const requirement = await createRequirement({
      requirementId,
      workspaceId: project.workspaceId,
      projectId: project.projectId,
      teamspaceTag: body.teamspaceTag ?? body.teamspace ?? project.teamspaceTag,
      requirementTitle: body.requirementTitle ?? body.title,
      requirementSummary: body.requirementSummary ?? body.summary,
      requirementBody: body.requirementBody ?? body.body,
      requirementStatus:
        parseRequirementStatus(body.requirementStatus ?? body.status) ??
        RequirementStatus.DRAFT,
      requirementPriority: parseRequirementPriority(
        body.requirementPriority ?? body.priority
      ),
      requirementDueDate: body.requirementDueDate ?? body.dueDate ?? null,
      ownerUserId,
    });

    return NextResponse.json({ requirement }, { status: 201 });
  } catch (error) {
    console.error("Failed to create project requirement", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to create requirement",
      },
      { status: 500 }
    );
  }
}
