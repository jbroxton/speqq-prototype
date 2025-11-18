import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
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

    // Fetch all roadmaps
    const roadmaps = await prisma.roadmap.findMany({
      where: { workspaceId },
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
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ roadmaps });
  } catch (error) {
    console.error("Failed to load roadmaps", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load roadmaps",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { workspaceId } = body;

  if (!workspaceId) {
    return NextResponse.json(
      { error: "workspaceId required" },
      { status: 400 }
    );
  }

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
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

    // Create roadmap
    const roadmap = await prisma.roadmap.create({
      data: {
        workspaceId,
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

    return NextResponse.json({ roadmap }, { status: 201 });
  } catch (error) {
    console.error("Failed to create roadmap", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to create roadmap",
      },
      { status: 500 }
    );
  }
}
