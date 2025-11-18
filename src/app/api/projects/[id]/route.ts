import { NextResponse } from "next/server";

import { Prisma, WorkspaceRole } from "@prisma/client";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteProject, getProject, updateProject } from "@/lib/data/projects";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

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

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to load project", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to load project",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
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
    const updated = await updateProject(id, {
      teamspaceTag: body.teamspaceTag ?? body.teamspace,
      projectName: body.projectName ?? body.name,
      projectDescription: body.projectDescription ?? body.description,
      projectStatus: body.projectStatus ?? body.status,
      projectPriority: body.projectPriority ?? body.priority,
      leadUserId: body.leadUserId ?? body.leadUser,
      projectDueDate: body.projectDueDate ?? body.dueDate,
    });

    return NextResponse.json({ project: updated });
  } catch (error) {
    console.error("Failed to update project", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to update project",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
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

    await deleteProject(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete project", error);
    return NextResponse.json(
      {
        error:
          error instanceof Prisma.PrismaClientInitializationError
            ? "Database connection failed. Verify DATABASE_URL and Postgres availability."
            : "Failed to delete project",
      },
      { status: 500 }
    );
  }
}
