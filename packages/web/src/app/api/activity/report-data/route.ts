import { prisma } from "@/lib/prisma";
import { dataForActivityReport } from "@prisma/client/sql";
import { anyDateStringSchema } from "@shared/zod/dateTimeSchemas";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const periodStartParam = anyDateStringSchema.safeParse(
    req.nextUrl.searchParams.get("start"),
    { reportInput: true },
  );
  const periodEndParam = anyDateStringSchema.safeParse(
    req.nextUrl.searchParams.get("end"),
  );

  const periodStart =
    periodStartParam.success ? periodStartParam.data : new Date(0);

  const periodEnd =
    periodEndParam.success ?
      periodEndParam.data
    : new Date("9999-12-31T23:59:59.999Z");

  try {
    const res = await prisma.$queryRawTyped(
      dataForActivityReport(periodStart, periodEnd),
    );

    return NextResponse.json({
      ok: true,
      data: res,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { ok: false, error: "Error accessing the database" },
      { status: 500 },
    );
  }
}
