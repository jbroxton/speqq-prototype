import { NextResponse } from "next/server";

import { Prisma, WorkspaceRole } from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

    const teams = await prisma.team.findMany({
      where: {
        workspaceId,
        OR: [
          { isPrivate: false },
          {
            memberships: {
              some: { userId: session.user.id },
            },
          },
        ],
      },
      include: {
        owner: {
          select: {
            userFirstName: true,
            userLastName: true,
            userEmail: true,
            userAvatarUrl: true,
          },
        },
        _count: {
          select: {
            memberships: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const teamsWithMembersCount = teams.map((team) => ({
      teamId: team.teamId,
      teamName: team.teamName,
      teamDescription: team.teamDescription,
      teamKey: team.teamKey,
      isPrivate: team.isPrivate,
      owner: team.owner,
      membersCount: team._count.memberships,
      createdAt: team.createdAt.toISOString(),
      updatedAt: team.updatedAt.toISOString(),
    }));

    return NextResponse.json({ teams: teamsWithMembersCount });
  } catch (error) {
    console.error("Failed to list teams", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load teams",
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

    const teamName = body.teamName ?? body.name ?? "Untitled team";
    const teamKey = body.teamKey ?? teamName.toLowerCase().replace(/\s+/g, "-");

    const team = await prisma.team.create({
      data: {
        workspaceId,
        teamName,
        teamDescription: body.teamDescription ?? body.description ?? null,
        teamKey,
        ownerUserId: session.user.id,
        isPrivate: body.isPrivate ?? false,
      },
      include: {
        owner: {
          select: {
            userFirstName: true,
            userLastName: true,
            userEmail: true,
            userAvatarUrl: true,
          },
        },
        _count: {
          select: {
            memberships: true,
          },
        },
      },
    });

    // Automatically add the creator as a team owner member
    await prisma.teamMembership.create({
      data: {
        teamId: team.teamId,
        userId: session.user.id,
        role: "OWNER",
      },
    });

    const teamResponse = {
      teamId: team.teamId,
      teamName: team.teamName,
      teamDescription: team.teamDescription,
      teamKey: team.teamKey,
      isPrivate: team.isPrivate,
      owner: team.owner,
      membersCount: 1, // Creator is the first member
      createdAt: team.createdAt.toISOString(),
      updatedAt: team.updatedAt.toISOString(),
    };

    return NextResponse.json({ team: teamResponse }, { status: 201 });
  } catch (error) {
    console.error("Failed to create team", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to create team",
      },
      { status: 500 }
    );
  }
}
