import { NextResponse } from "next/server";

import { RequirementStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{
    tableId: string;
  }>;
};

export async function GET(_request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    const rows = await prisma.requirementTableRow.findMany({
      where: { tableId },
      orderBy: { rowOrder: "asc" },
    });
    return NextResponse.json({ rows });
  } catch (error) {
    console.error("Failed to list requirement table rows", error);
    return NextResponse.json({ error: "Unable to load requirement table rows" }, { status: 500 });
  }
}

export async function POST(request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    const body = await request.json().catch(() => ({}));
    const status: RequirementStatus =
      body.status && Object.values(RequirementStatus).includes(body.status)
        ? body.status
        : RequirementStatus.DRAFT;
    const row = await prisma.requirementTableRow.create({
      data: {
        tableId,
        rowOrder: body.rowOrder ?? 0,
        parentRowId: body.parentRowId ?? null,
        title: body.title ?? "",
        summary: body.summary ?? "",
        owner: body.owner ?? "",
        status,
      },
    });
    return NextResponse.json({ row }, { status: 201 });
  } catch (error) {
    console.error("Failed to create requirement table row", error);
    return NextResponse.json({ error: "Unable to create requirement table row" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    const body = await request.json().catch(() => ({}));
    const rowId: string | undefined = body.rowId;
    if (!rowId) {
      return NextResponse.json({ error: "rowId is required" }, { status: 400 });
    }

    const existingRow = await prisma.requirementTableRow.findUnique({ where: { rowId } });
    if (!existingRow || existingRow.tableId !== tableId) {
      return NextResponse.json({ error: "Row does not belong to this table" }, { status: 404 });
    }

    const data: Record<string, unknown> = {
      rowOrder: body.rowOrder ?? undefined,
      title: body.title ?? undefined,
      summary: body.summary ?? undefined,
      owner: body.owner ?? undefined,
      parentRowId: body.parentRowId ?? undefined,
    };

    if (body.status) {
      if (!Object.values(RequirementStatus).includes(body.status)) {
        return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
      }
      data.status = body.status;
    }

    const row = await prisma.requirementTableRow.update({
      where: { rowId },
      data,
    });

    return NextResponse.json({ row });
  } catch (error) {
    console.error("Failed to update requirement table row", error);
    return NextResponse.json({ error: "Unable to update requirement table row" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    const body = await request.json().catch(() => ({}));
    const rowId = body.rowId as string | undefined;
    const rowIds = Array.isArray(body.rowIds)
      ? (body.rowIds as string[])
      : rowId
        ? [rowId]
        : [];

    if (!rowIds.length) {
      return NextResponse.json({ error: "rowIds is required" }, { status: 400 });
    }

    await prisma.requirementTableRow.deleteMany({
      where: {
        tableId,
        rowId: { in: rowIds },
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete requirement table row", error);
    return NextResponse.json({ error: "Unable to delete requirement table row" }, { status: 500 });
  }
}
