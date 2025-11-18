import { NextRequest, NextResponse } from "next/server";
import { Prisma, WorkspaceRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { roadmapItemId, newPhase, newOrder, workspaceId } = body;

  if (!roadmapItemId || !workspaceId) {
    return NextResponse.json(
      { error: "roadmapItemId and workspaceId required" },
      { status: 400 }
    );
  }

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    // Check roadmap item exists and get roadmap
    const roadmapItem = await prisma.roadmapItem.findUnique({
      where: { id: roadmapItemId },
      include: {
        roadmap: {
          select: { workspaceId: true },
        },
      },
    });

    if (!roadmapItem) {
      return NextResponse.json({ error: "Roadmap item not found" }, { status: 404 });
    }

    // Check workspace membership and permissions
    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: roadmapItem.roadmap.workspaceId,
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

    // Update roadmap item phase and order
    const updated = await prisma.roadmapItem.update({
      where: { id: roadmapItemId },
      data: {
        phase: newPhase,
        itemOrder: newOrder ?? 0,
      },
    });

    return NextResponse.json({ success: true, roadmapItem: updated });
  } catch (error) {
    console.error("Failed to reorder roadmap", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to update roadmap item phase",
      },
      { status: 500 }
    );
  }
}
