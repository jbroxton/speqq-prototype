import { NextResponse } from "next/server";

import { RequirementStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

const DEFAULT_ROW_COUNT = 5;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const requirementId = url.searchParams.get("requirementId");

  try {
    const tables = await prisma.requirementTable.findMany({
      where: requirementId ? { requirementId } : undefined,
      orderBy: { createdAt: "asc" },
      include: {
        rows: {
          orderBy: { rowOrder: "asc" },
        },
      },
    });

    return NextResponse.json({ tables });
  } catch (error) {
    console.error("Failed to list requirement tables", error);
    return NextResponse.json({ error: "Unable to load requirement tables" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const requirementId: string | undefined = body.requirementId;
    if (!requirementId) {
      return NextResponse.json({ error: "requirementId is required" }, { status: 400 });
    }

    const table = await prisma.requirementTable.create({
      data: {
        requirementId,
        tableTitle: body.tableTitle ?? null,
      },
    });

    await prisma.requirementTableRow.createMany({
      data: Array.from({ length: DEFAULT_ROW_COUNT }).map((_, index) => ({
        tableId: table.tableId,
        rowOrder: index,
        parentRowId: null,
        title: "",
        summary: "",
        owner: "",
        status: RequirementStatus.DRAFT,
      })),
    });

    const tableWithRows = await prisma.requirementTable.findUnique({
      where: { tableId: table.tableId },
      include: {
        rows: {
          orderBy: { rowOrder: "asc" },
        },
      },
    });

    return NextResponse.json({ table: tableWithRows }, { status: 201 });
  } catch (error) {
    console.error("Failed to create requirement table", error);
    return NextResponse.json({ error: "Unable to create requirement table" }, { status: 500 });
  }
}
