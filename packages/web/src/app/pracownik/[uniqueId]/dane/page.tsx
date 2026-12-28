import { requireEmployee } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toPlain } from "@/lib/utils";
import { getGroupsForRank, otherRanks, rankGroups } from "@shared/config/ranks";
import { snowflakeSchema } from "@shared/zod/discordSchemas";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import IsActiveBadge from "@/components/employee/badges";
import { AdditionalRolesCollapsible } from "@/components/employee/additionalRolesCollapsible";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isManager } from "@/lib/employee";
import { DisplayEmployeeChanges } from "@/components/employee/employeeChanges";
import { Metadata } from "next";
import { DisplayLoas } from "@/components/employee/loas";
import z from "zod";
import EmployeeInfoTable from "./employeeInfoTable";

export type GetEmployeReturnType = Awaited<ReturnType<typeof getEmployee>>;
async function getEmployee(uniqueId: string | number) {
  "use cache: remote";
  cacheTag("all");
  cacheTag(`employee:uniqueId:${uniqueId}`);
  cacheLife("max");

  const where =
    typeof uniqueId === "string" ? { discordId: uniqueId } : { id: uniqueId };

  const res = await prisma.employee.findUnique({
    where,
    include: {
      employeeChanges: {
        select: {
          id: true,
          type: true,
          newRole: true,
          reason: true,
          note: true,
          issuer: { omit: { robloxId: true } },
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      qualification: true,
      loas: {
        select: {
          approvedBy: true,
          createdAt: true,
          endDate: true,
          id: true,
          reason: true,
          startDate: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (res) {
    cacheTag(`employee:uniqueId:${res.discordId}`);
    cacheTag(`employee:uniqueId:${res.id}`);
  }

  return toPlain(res);
}

export default async function DanePracownikaComponent(
  props: PageProps<"/pracownik/[uniqueId]/dane">,
) {
  const sessionEmployee = await requireEmployee();

  const { uniqueId } = await props.params;
  const parsedUniqueId = z
    .union([snowflakeSchema, z.coerce.number().min(1)])
    .safeParse(uniqueId);
  if (!parsedUniqueId.success) {
    notFound();
  }
  const employee = await getEmployee(parsedUniqueId.data);
  if (!employee) {
    notFound();
  }

  const canSessionViewChanges =
    isManager(sessionEmployee.rank) ||
    sessionEmployee.role === "Dev" ||
    sessionEmployee.id === employee.id;

  const employeeCommitteesMapped = new Map<string, string[]>();
  employee.committees
    .map((committee) => getGroupsForRank(committee))
    .map((e) =>
      e.map((f) => {
        const curr = employeeCommitteesMapped.get(f.group.name);
        if (curr) {
          employeeCommitteesMapped.set(f.group.name, [...curr, f.role.name]);
        } else {
          employeeCommitteesMapped.set(f.group.name, [f.role.name]);
        }
      }),
    );

  const groups: Array<keyof typeof rankGroups> = [];
  const vals: Array<keyof typeof otherRanks>[] = [];

  employeeCommitteesMapped
    .entries()
    .toArray()
    .forEach(([groupName, roles]) => {
      groups.push(groupName as keyof typeof rankGroups);
      vals.push(roles as Array<keyof typeof otherRanks>);
    });

  return (
    <div className="max-w-190 w-full self-center px-10 mb-15">
      <Card className="">
        <CardHeader>
          <div className="flex flex-col m-4 sm:m-10 text-base sm:text-lg [&_thead]:max-sm:text-sm">
            <CardTitle>
              <h1 className="text-lg sm:text-3xl font-bold text-center">
                KARTA PRACOWNIKA
              </h1>
            </CardTitle>
            <CardDescription>
              <h2 className="text-base sm:text-xl font-bold text-center">
                Elektrowni Jądrowej im. <br /> Marii Skłodowskiej-Curie w
                Żarnowcu
              </h2>
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-10" />
          <EmployeeInfoTable employee={employee} />

          <Separator className="my-10 max-w-200 self-center" />

          <div className="max-w-200 w-full flex flex-col gap-3 self-center">
            <h2 className="text-lg sm:text-xl font-bold text-center">
              Uprawnienia
            </h2>
            <table className="w-full border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="text-center align-bottom">Uprawnienie</th>
                  <th className="text-center pr-10 align-bottom">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="text-center">Pracownik</td>
                  <td className="text-center pr-10">
                    <IsActiveBadge
                      style={
                        employee.qualification?.pracownik ? "Green" : "Red"
                      }
                      value={employee.qualification?.pracownik ? "Tak" : "Nie"}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="text-center">Jądrowy</td>
                  <td className="text-center pr-10">
                    <IsActiveBadge
                      style={employee.qualification?.jadrowy ? "Green" : "Red"}
                      value={employee.qualification?.jadrowy ? "Tak" : "Nie"}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="text-center">Kierownik Zmiany</td>
                  <td className="text-center pr-10">
                    <IsActiveBadge
                      style={
                        employee.qualification?.kierownikZmiany ?
                          "Green"
                        : "Red"
                      }
                      value={
                        employee.qualification?.kierownikZmiany ? "Tak" : "Nie"
                      }
                    />
                  </td>
                </tr>
                <tr>
                  <td className="text-center">Szkoleniowiec</td>
                  <td className="text-center pr-10">
                    <IsActiveBadge
                      style={
                        employee.qualification?.szkoleniowiec ? "Green" : "Red"
                      }
                      value={
                        employee.qualification?.szkoleniowiec ? "Tak" : "Nie"
                      }
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <Separator className="my-10 max-w-200 self-center" />
          <div className="max-w-200 w-full flex flex-col gap-3 self-center">
            <AdditionalRolesCollapsible groups={groups} values={vals} />
          </div>

          {canSessionViewChanges && (
            <>
              <Separator className="my-10 max-w-200 self-center" />
              <div className="max-w-200 w-full flex flex-col gap-3 self-center">
                <DisplayEmployeeChanges
                  employeeChanges={employee.employeeChanges}
                />
              </div>
            </>
          )}

          {canSessionViewChanges && (
            <>
              <Separator className="my-10 max-w-200 self-center" />
              <div className="max-w-200 w-full flex flex-col gap-3 self-center">
                <DisplayLoas loas={employee.loas} />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export async function generateMetadata({}: PageProps<"/pracownik/[uniqueId]/dane">): Promise<Metadata> {
  return {
    title: `Panel Pracownika`,
    openGraph: {
      title: `Panel Pracownika`,
      siteName: "System teleinformatyczny ŻEJ",
    },
  };
}
