import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  const { workspaceId } = await params;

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

    const members = await prisma.workspaceMembership.findMany({
      where: { workspaceId },
      include: {
        user: {
          select: {
            userId: true,
            userFirstName: true,
            userLastName: true,
            userEmail: true,
            userAvatarUrl: true,
          },
        },
      },
      orderBy: [
        { user: { userLastName: "asc" } },
        { user: { userFirstName: "asc" } },
      ],
    });

    return NextResponse.json({
      members: members
        .map((member) => member.user)
        .filter((user): user is NonNullable<typeof user> => Boolean(user)),
    });
  } catch (error) {
    console.error("Failed to load workspace members", error);
    return NextResponse.json(
      { error: "Failed to load workspace members" },
      { status: 500 }
    );
  }
}
