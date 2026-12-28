import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { sharedConfig } from "@shared/config/config";
import { employeePostSchema } from "@shared/zod/employeeSchemas";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => "JSON z prismy sie rozwalil");

  const parsedBody = employeePostSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid body" },
      { status: 400 },
    );
  }

  const { discordId, committees, nameIC, robloxId, qualification } =
    parsedBody.data;

  try {
    const res = await prisma.employee.create({
      data: {
        discordId,
        committees,
        nameIC,
        robloxId,
        qualification: {
          create: qualification,
        },
        employeeChanges: {
          create: {
            newRole: parsedBody.data.rank,
            type: "promotion" satisfies keyof typeof sharedConfig.changeType,
            reason: "Awans Inicjujący",
            issuer: {
              connect: {
                discordId:
                  parsedBody.data.issuerId ?? parsedBody.data.discordId,
              },
            },
          },
        },
      },
      include: {
        qualification: {
          select: {
            jadrowy: true,
            kierownikZmiany: true,
            pracownik: true,
            szkoleniowiec: true,
          },
        },
        employeeChanges: {
          orderBy: { createdAt: "desc" },
          select: { newRole: true },
          take: 1,
        },
      },
    });

    revalidateTag("employees", { expire: 0 });
    revalidateTag(`employee:uniqueId:${discordId}`, { expire: 0 });
    revalidateTag(`employee:uniqueId:${res.id}`, { expire: 0 });

    return NextResponse.json({ ok: true, data: res }, { status: 201 });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: `This ${(err.meta?.target as string[]).join(", ")} is already tied to an employee`,
        },
        { status: 409 },
      );
    } else {
      console.error(err);
      return NextResponse.json(
        { ok: false, error: "Error accessing the database" },
        { status: 500 },
      );
    }
  }
}
