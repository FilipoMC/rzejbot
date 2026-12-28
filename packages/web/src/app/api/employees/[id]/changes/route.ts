import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { snowflakeSchema } from "@shared/zod/discordSchemas";
import { employeeWithChangesPostSchema } from "@shared/zod/employeeSchemas";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: RouteContext<"/api/employees/[id]/changes">,
) {
  const { id } = await params;
  const parsedDcId = snowflakeSchema.safeParse(id);
  if (!parsedDcId.success) {
    return NextResponse.json(
      { ok: false, error: "Bad Request" },
      { status: 400 },
    );
  }
  const body = await req.json().catch(() => "JSON z prismy sie rozwalil");
  const bodyParsed = employeeWithChangesPostSchema.safeParse(body);
  if (!bodyParsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid Body" },
      { status: 400 },
    );
  }

  try {
    const res = await prisma.employeeChange.create({
      data: {
        employee: {
          connect: {
            discordId: parsedDcId.data,
            system: false,
          },
        },
        ...bodyParsed.data,
      },
      include: {
        employee: {
          include: {
            qualification: {
              select: {
                pracownik: true,
                jadrowy: true,
                kierownikZmiany: true,
                szkoleniowiec: true,
              },
            },
            employeeChanges: {
              orderBy: { createdAt: "desc" },
              select: {
                newRole: true,
              },
              take: 1,
            },
          },
        },
        issuer: {
          omit: {
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    revalidateTag("employees", { expire: 0 });
    revalidateTag(`employee:uniqueId:{${res.employee.discordId}}`, {
      expire: 0,
    });

    return NextResponse.json({ ok: true, data: res }, { status: 201 });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json(
        { ok: false, error: "Not Found" },
        { status: 404 },
      );
    } else {
      console.log(err);
      return NextResponse.json(
        { ok: false, error: "Internal Error" },
        { status: 500 },
      );
    }
  }
}
