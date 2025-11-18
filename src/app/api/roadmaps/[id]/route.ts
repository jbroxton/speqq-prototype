import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId");

  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId required" }, { status: 400 });
  }

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    // Check workspace membership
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

    // Await params and get roadmap ID
    const { id: roadmapId } = await params;

    // Fetch roadmap with items
    const roadmap = await prisma.roadmap.findUnique({
      where: { roadmapId },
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
        roadmapItems: {
          include: {
            project: {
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
            },
            requirement: {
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
            },
          },
          orderBy: {
            itemOrder: "asc",
          },
        },
      },
    });

    if (!roadmap) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    if (roadmap.workspaceId !== workspaceId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    return NextResponse.json({ roadmap, items: roadmap.roadmapItems });
  } catch (error) {
    console.error("Failed to load roadmap", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load roadmap",
      },
      { status: 500 }
    );
  }
}
