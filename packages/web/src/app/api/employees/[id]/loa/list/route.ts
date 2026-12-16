import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: RouteContext<"/api/employees/[id]/loa/list">,
) {
  const { id } = await params;
  const res = await prisma.lOA.findMany({
    where: { employee: { discordId: id } },
    include: {
      employee: { select: { discordId: true } },
      approvedBy: { select: { discordId: true } },
    },
    orderBy: {
      startDate: "desc",
    },
  });

  if (!res) {
    return NextResponse.json(
      { ok: false, error: "Not Found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, data: res });
}
