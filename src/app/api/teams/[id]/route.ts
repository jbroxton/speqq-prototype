import { NextResponse } from "next/server";

import { Prisma } from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const params = await context.params;
    const team = await prisma.team.findUnique({
      where: { teamId: params.id },
      include: {
        owner: {
          select: {
            userFirstName: true,
            userLastName: true,
            userEmail: true,
            userAvatarUrl: true,
          },
        },
        workspace: {
          select: {
            workspaceId: true,
            workspaceName: true,
          },
        },
        _count: {
          select: {
            memberships: true,
          },
        },
      },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Check if user has access to this team
    const membership = await prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: team.workspaceId,
          userId: session.user.id,
        },
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    // If team is private, check if user is a member
    if (team.isPrivate) {
      const teamMembership = await prisma.teamMembership.findUnique({
        where: {
          teamId_userId: {
            teamId: team.teamId,
            userId: session.user.id,
          },
        },
      });

      if (!teamMembership) {
        return NextResponse.json({ error: "forbidden" }, { status: 403 });
      }
    }

    const teamResponse = {
      teamId: team.teamId,
      teamName: team.teamName,
      teamDescription: team.teamDescription,
      teamKey: team.teamKey,
      isPrivate: team.isPrivate,
      owner: team.owner,
      workspace: team.workspace,
      membersCount: team._count.memberships,
      createdAt: team.createdAt.toISOString(),
      updatedAt: team.updatedAt.toISOString(),
    };

    return NextResponse.json({ team: teamResponse });
  } catch (error) {
    console.error("Failed to get team", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load team",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
    }

    const params = await context.params;
    const body = await request.json().catch(() => ({}));

    const team = await prisma.team.findUnique({
      where: { teamId: params.id },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Check if user is a team admin or owner
    const teamMembership = await prisma.teamMembership.findUnique({
      where: {
        teamId_userId: {
          teamId: team.teamId,
          userId: session.user.id,
        },
      },
    });

    if (!teamMembership || (teamMembership.role !== "OWNER" && teamMembership.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Only team owners and admins can update team details" },
        { status: 403 }
      );
    }

    const updatedTeam = await prisma.team.update({
      where: { teamId: params.id },
      data: {
        teamName: body.teamName ?? team.teamName,
        teamDescription: body.teamDescription ?? team.teamDescription,
        isPrivate: body.isPrivate ?? team.isPrivate,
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

    const teamResponse = {
      teamId: updatedTeam.teamId,
      teamName: updatedTeam.teamName,
      teamDescription: updatedTeam.teamDescription,
      teamKey: updatedTeam.teamKey,
      isPrivate: updatedTeam.isPrivate,
      owner: updatedTeam.owner,
      membersCount: updatedTeam._count.memberships,
      createdAt: updatedTeam.createdAt.toISOString(),
      updatedAt: updatedTeam.updatedAt.toISOString(),
    };

    return NextResponse.json({ team: teamResponse });
  } catch (error) {
    console.error("Failed to update team", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to update team",
      },
      { status: 500 }
    );
  }
}
