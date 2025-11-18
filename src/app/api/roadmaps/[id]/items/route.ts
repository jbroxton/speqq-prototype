import { NextRequest, NextResponse } from "next/server";
import { Prisma, WorkspaceRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const body = await request.json();
  const { type, workspaceId, phase, projectName, requirementTitle } = body;

  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId required" }, { status: 400 });
  }

  if (type !== "project" && type !== "feature") {
    return NextResponse.json({ error: "Unsupported item type" }, { status: 400 });
  }

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    // Await params
    const { id: roadmapId } = await params;

    // Check roadmap exists and belongs to workspace
    const roadmap = await prisma.roadmap.findUnique({
      where: { roadmapId },
      select: { workspaceId: true },
    });

    if (!roadmap) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    if (roadmap.workspaceId !== workspaceId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    // Check workspace membership and permissions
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
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    if (type === "project") {
      const result = await prisma.$transaction(async (tx) => {
        const project = await tx.project.create({
          data: {
            workspaceId,
            leadUserId: session.user.id,
            projectName: projectName ?? "Untitled project",
          },
          include: {
            lead: {
              select: {
                userId: true,
                userFirstName: true,
                userLastName: true,
                userEmail: true,
                userAvatarUrl: true,
              },
            },
            requirements: {
              select: {
                requirementId: true,
                requirementStatus: true,
              },
            },
          },
        });

        const roadmapItem = await tx.roadmapItem.create({
          data: {
            roadmapId,
            projectId: project.projectId,
            phase: phase ?? "backlog",
            itemOrder: 0,
          },
        });

        return { project, roadmapItem };
      });

      return NextResponse.json(
        {
          success: true,
          item: {
            id: result.roadmapItem.id,
            project: result.project,
            phase: result.roadmapItem.phase,
            itemOrder: result.roadmapItem.itemOrder,
          },
        },
        { status: 201 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const requirement = await tx.requirement.create({
        data: {
          workspaceId,
          requirementTitle: requirementTitle ?? "Untitled feature",
          ownerUserId: session.user.id,
        },
        include: {
          owner: {
            select: {
              userId: true,
              userFirstName: true,
              userLastName: true,
              userEmail: true,
              userAvatarUrl: true,
            },
          },
        },
      });

      const roadmapItem = await tx.roadmapItem.create({
        data: {
          roadmapId,
          requirementId: requirement.requirementId,
          phase: phase ?? "backlog",
          itemOrder: 0,
        },
      });

      return { requirement, roadmapItem };
    });

    return NextResponse.json(
      {
        success: true,
        item: {
          id: result.roadmapItem.id,
          requirement: result.requirement,
          phase: result.roadmapItem.phase,
          itemOrder: result.roadmapItem.itemOrder,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create roadmap item", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to create roadmap item",
      },
      { status: 500 }
    );
  }
}
