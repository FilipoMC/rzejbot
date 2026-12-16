import { getCurrentEmployee } from "@/lib/auth";
import { serializeError } from "@prisma/studio-core/data/bff";
import { createPostgresJSExecutor } from "@prisma/studio-core/data/postgresjs";
import { NextRequest, NextResponse } from "next/server";
import postgres from "postgres";

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL is missing");
}

const sql = postgres(url);
const executor = createPostgresJSExecutor(sql);

export async function POST(req: NextRequest) {
  const employee = await getCurrentEmployee();

  if (!employee) {
    return NextResponse.json([serializeError(new Error("Unauthorized"))], {
      status: 401,
    });
  }

  if (employee.role !== "Dev") {
    return NextResponse.json([serializeError(new Error("Forbidden"))], {
      status: 403,
    });
  }

  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json([serializeError(new Error("Bad request"))], {
      status: 400,
    });
  }

  const { query } = body;

  const [error, results] = await executor.execute(query);

  if (error) {
    return NextResponse.json([serializeError(error)]);
  }

  return NextResponse.json([null, results]);
}
