import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{
    tableId: string;
  }>;
};

export async function GET(_request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    const table = await prisma.requirementTable.findUnique({
      where: { tableId },
      include: {
        rows: {
          orderBy: { rowOrder: "asc" },
        },
      },
    });

    if (!table) {
      return NextResponse.json({ error: "Requirement table not found" }, { status: 404 });
    }

    return NextResponse.json({ table });
  } catch (error) {
    console.error("Failed to load requirement table", error);
    return NextResponse.json({ error: "Unable to load requirement table" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    const body = await request.json().catch(() => ({}));
    const table = await prisma.requirementTable.update({
      where: { tableId },
      data: {
        tableTitle: body.tableTitle ?? null,
      },
    });
    return NextResponse.json({ table });
  } catch (error) {
    console.error("Failed to update requirement table", error);
    return NextResponse.json({ error: "Unable to update requirement table" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Params) {
  const { tableId } = await context.params;
  try {
    await prisma.requirementTable.delete({ where: { tableId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete requirement table", error);
    return NextResponse.json({ error: "Unable to delete requirement table" }, { status: 500 });
  }
}
