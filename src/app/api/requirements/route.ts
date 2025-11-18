import { NextResponse } from "next/server";

import {
  Prisma,
  RequirementPriority,
  RequirementStatus,
  WorkspaceRole,
} from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRequirement, listRequirements } from "@/lib/data/requirements";
import { getDefaultRequirementOwnerId } from "@/lib/data/users";

function parseRequirementStatus(value: string | null): RequirementStatus | undefined {
  if (!value) return undefined;
  return RequirementStatus[value as keyof typeof RequirementStatus];
}

function parseRequirementPriority(
  value: string | null
): RequirementPriority | undefined {
  if (!value) return undefined;
  return RequirementPriority[value as keyof typeof RequirementPriority];
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const workspaceId = url.searchParams.get("workspaceId");
  if (!workspaceId) {
    return NextResponse.json(
      { error: "workspaceId is required" },
      { status: 400 }
    );
  }

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: session.user.id,
        },
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const status = parseRequirementStatus(url.searchParams.get("status"));
    const projectId = url.searchParams.get("projectId");
    const teamspaceTag = url.searchParams.get("teamspaceTag");

    const requirements = await listRequirements({
      workspaceId,
      projectId: projectId ?? undefined,
      status,
      teamspaceTag: teamspaceTag ?? undefined,
    });

    return NextResponse.json({ requirements });
  } catch (error) {
    console.error("Failed to list requirements", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load requirements",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const workspaceId =
      body.workspaceId ?? body.workspace_id ?? body.workspace ?? null;
    if (!workspaceId) {
      return NextResponse.json(
        { error: "workspaceId is required" },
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
          workspaceId,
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

    const requirementId =
      body.requirementId ?? body.id ?? `req-${crypto.randomUUID()}`;
    const ownerUserId =
      body.ownerUserId ??
      body.ownerId ??
      (await getDefaultRequirementOwnerId());

    const requirement = await createRequirement({
      requirementId,
      workspaceId,
      projectId: body.projectId ?? body.project_id ?? null,
      teamspaceTag: body.teamspaceTag ?? body.teamspace ?? null,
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
    console.error("Failed to create requirement", error);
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
