import { NextResponse } from "next/server";

import { Prisma, WorkspaceRole } from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createProject, listProjects } from "@/lib/data/projects";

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

    const projects = await listProjects(workspaceId);
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Failed to list projects", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load projects",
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

    const projectId = body.projectId ?? body.id ?? `project-${crypto.randomUUID()}`;
    const project = await createProject({
      projectId,
      workspaceId,
      teamspaceTag: body.teamspaceTag ?? body.teamspace ?? null,
      projectName: body.projectName ?? body.name,
      projectDescription: body.projectDescription ?? body.description,
      projectStatus: body.projectStatus ?? body.status,
      projectPriority: body.projectPriority ?? body.priority,
      leadUserId: body.leadUserId ?? body.leadUser ?? null,
      projectDueDate: body.projectDueDate ?? body.dueDate ?? null,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Failed to create project", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to create project",
      },
      { status: 500 }
    );
  }
}
