"use server";

import { getCurrentEmployee } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { employeeIdentifierSchema } from "@shared/zod/employeeSchemas";
import { shiftNumberSchema } from "@shared/zod/shiftSchemas";
import { revalidateTag } from "next/cache";
import z from "zod";

export type ActionState = {
  status: string;
};

export async function devAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const employee = await getCurrentEmployee();

  if (employee?.role !== "Dev") {
    return { status: "no perms lol" };
  }

  const action = formData.get("action");

  switch (action) {
    case "invalidate-cache": {
      const cache = formData.get("cache");
      const format = formData.get("format");

      if (typeof format !== "string" || !format.trim()) {
        return { status: "invalid format" };
      }

      if (!format.includes("{}")) {
        revalidateTag(format, { expire: 0 });
        return { status: "! cache invalidated" };
      }

      if (typeof cache !== "string" || !cache.trim()) {
        return { status: "invalid input" };
      }

      revalidateTag(format.replace("{}", cache), { expire: 0 });

      return { status: "! cache invalidated" };
    }

    case "change-emp-access": {
      const state = z.coerce.boolean().safeParse(formData.get("state"));
      const empIdentifier = employeeIdentifierSchema.safeParse(
        formData.get("emp"),
      );

      if (!state.success) {
        return { status: "invalid state" };
      }
      if (!empIdentifier.success) {
        return { status: "invalid employee" };
      }

      const where =
        empIdentifier.data?.discordId ?
          ({
            discordId: empIdentifier.data.discordId,
          } satisfies Prisma.EmployeeWhereInput)
        : ({
            nameIC: empIdentifier.data?.nameIC ?? "",
          } satisfies Prisma.EmployeeWhereInput);

      try {
        await prisma.employee.update({
          where,
          data: { active: state.data },
        });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
          return {
            status: `${e.code}: ${e.message}`,
          };
        }

        return {
          status: e instanceof Error ? e.message : String(e),
        };
      }

      revalidateTag("employees", { expire: 0 });

      return { status: "! employee access changed" };
    }

    case "shorten-emp-shift": {
      const empIdentifier = employeeIdentifierSchema.safeParse(
        formData.get("emp"),
      );
      const shiftnum = shiftNumberSchema.safeParse(formData.get("shiftnumber"));
      const amount = z.coerce.number().safeParse(formData.get("amount"));

      if (!empIdentifier.success) {
        return { status: "invalid emp" };
      }

      if (!shiftnum.success) {
        return { status: "invalid shift" };
      }

      if (!amount.success) {
        return { status: "invalid amount" };
      }

      const employeeWhere =
        empIdentifier.data?.discordId ?
          ({
            discordId: empIdentifier.data.discordId,
          } satisfies Prisma.EmployeeWhereInput)
        : ({
            nameIC: empIdentifier.data?.nameIC ?? "",
          } satisfies Prisma.EmployeeWhereInput);

      try {
        const log = await prisma.shiftEmployeeLog.findFirst({
          where: {
            employee: employeeWhere,
            shift: { shiftNumber: shiftnum.data },
          },
        });

        if (!log) {
          throw new Error("Log not found");
        }

        if (log.clockedTime === null) {
          throw new Error("Employee not clocked");
        }

        await prisma.shiftEmployeeLog.update({
          where: {
            shiftId_employeeId: {
              employeeId: log.employeeId,
              shiftId: log.shiftId,
            },
          },
          data: {
            clockedTime: log.clockedTime - amount.data,
          },
        });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
          return {
            status: `${e.code}: ${e.message}`,
          };
        }

        return {
          status: e instanceof Error ? e.message : String(e),
        };
      }

      revalidateTag(`shiftReport:number:${shiftnum.data}`, { expire: 0 });

      return { status: "! removed x minutes from clocked time" };
    }

    case "change-um-plan-approval": {
      const state = z.coerce.boolean().safeParse(formData.get("state"));
      const shiftnum = shiftNumberSchema.safeParse(formData.get("shiftnumber"));

      if (!state.success) {
        return { status: "invalid state" };
      }

      if (!shiftnum.success) {
        return { status: "invalid shift" };
      }

      try {
        await prisma.shift.update({
          where: { shiftNumber: shiftnum.data },
          data: { approvedByUM: state.data },
        });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
          return {
            status: `${e.code}: ${e.message}`,
          };
        }

        return {
          status: e instanceof Error ? e.message : String(e),
        };
      }

      revalidateTag(`shift:number:${shiftnum.data}`, { expire: 0 });

      return { status: "! changed plan um approval" };
    }

    case "change-employee-dose": {
      const empIdentifier = employeeIdentifierSchema.safeParse(
        formData.get("emp"),
      );
      const shiftnum = shiftNumberSchema.safeParse(formData.get("shiftnumber"));
      const dose = z
        .string()
        .trim()
        .transform((val) => (val.length === 0 ? null : Number(val)))
        .transform((val) => (!Number.isFinite(val) ? null : val))
        .safeParse(formData.get("dose"));
      const time = z
        .string()
        .trim()
        .transform((val) => (val.length === 0 ? null : Number(val)))
        .transform((val) => (!Number.isFinite(val) ? null : val))
        .safeParse(formData.get("time"));

      if (!empIdentifier.success) {
        return { status: "invalid emp" };
      }

      if (!shiftnum.success) {
        return { status: "invalid shift" };
      }

      if (!dose.success) {
        return { status: "invalid does" };
      }

      if (!time.success) {
        return { status: "invalid time" };
      }

      const employeeWhere =
        empIdentifier.data?.discordId ?
          ({
            discordId: empIdentifier.data.discordId,
          } satisfies Prisma.EmployeeWhereInput)
        : ({
            nameIC: empIdentifier.data?.nameIC ?? "",
          } satisfies Prisma.EmployeeWhereInput);

      try {
        const log = await prisma.shiftEmployeeLog.findFirst({
          where: {
            employee: employeeWhere,
            shift: { shiftNumber: shiftnum.data },
          },
        });

        if (!log) {
          throw new Error("Log not found");
        }

        await prisma.shiftEmployeeLog.update({
          where: {
            shiftId_employeeId: {
              employeeId: log.employeeId,
              shiftId: log.shiftId,
            },
          },
          data: {
            dose: dose.data,
            exposureTime: time.data,
          },
        });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
          return {
            status: `${e.code}: ${e.message}`,
          };
        }

        return {
          status: e instanceof Error ? e.message : String(e),
        };
      }

      revalidateTag(`shiftReport:number:${shiftnum.data}`, { expire: 0 });

      return { status: "! changed employee dose" };
    }

    case "reset-shift-stations": {
      const shiftnum = shiftNumberSchema.safeParse(formData.get("shiftnumber"));

      if (!shiftnum.success) {
        return { status: "invalid shift" };
      }

      try {
        const shift = await prisma.shift.findFirst({
          where: {
            shiftNumber: shiftnum.data,
          },
        });

        if (!shift) {
          throw new Error("shift not found");
        }

        await prisma.shiftEmployeeLog.updateMany({
          where: {
            shiftId: shift.id,
          },
          data: {
            stations: [],
            stationTimes: [],
            mode: [],
            rating: [],
          },
        });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
          return {
            status: `${e.code}: ${e.message}`,
          };
        }

        return {
          status: e instanceof Error ? e.message : String(e),
        };
      }

      revalidateTag(`shiftReport:number:${shiftnum.data}`, { expire: 0 });

      return { status: "! reset shift stations" };
    }

    default:
      return { status: "unknown action" };
  }
}
