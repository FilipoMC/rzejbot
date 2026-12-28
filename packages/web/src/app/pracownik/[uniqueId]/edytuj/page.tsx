import { requireEmployee } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toPlain } from "@/lib/utils";
import { getGroupsForRank, otherRanks, rankGroups } from "@shared/config/ranks";
import { snowflakeSchema } from "@shared/zod/discordSchemas";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import IsActiveBadge from "@/components/employee/badges";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isManager, isPlantManager } from "@/lib/employee";
import { Metadata } from "next";
import z from "zod";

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

  cacheTag(`employee:uniqueId:${res?.discordId}`);
  cacheTag(`employee:uniqueId:${res?.id}`);

  return toPlain(res);
}

export default async function DanePracownikaComponent(
  props: PageProps<"/pracownik/[uniqueId]/dane">,
) {
  const sessionEmployee = await requireEmployee();
  if (isPlantManager(sessionEmployee.rank) || sessionEmployee.role === "Dev") {
  }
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
        <CardContent></CardContent>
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
