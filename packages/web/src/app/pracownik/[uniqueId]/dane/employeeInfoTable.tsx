import IsActiveBadge from "@/components/employee/badges";
import RobloxUsername from "@/components/robloxUsername";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Suspense } from "react";
import { GetEmployeReturnType } from "./page";
import { mainRanks, rankGroups } from "@shared/config/ranks";
import { sharedConfig } from "@shared/config/config";

export default function EmployeeInfoTable({
  employee,
}: {
  employee: NonNullable<GetEmployeReturnType>;
}) {
  const employeeStatusBadge = (): { style: string; value: string } => {
    const currentDate = new Date();
    const isOnLoa = employee.loas?.[0]?.endDate > currentDate;

    if (isOnLoa) {
      return {
        style: "Blue",
        value: "Na Urlopie",
      };
    } else {
      return {
        style: employee.active ? "Green" : "Red",
        value: employee.active ? "Aktywny" : "Nieaktywny",
      };
    }
  };
  const academicTitle = employee.committees.filter((e) =>
    (rankGroups["Stopnie I Tytuły"].ranks as string[]).includes(e),
  )[0] as "Profesor" | "Doktor Habilitowany" | "Doktor" | "";
  const employeeRankColor =
    sharedConfig.roleColors[
      employee.employeeChanges[0].newRole as keyof typeof mainRanks
    ];

  const rows = [
    {
      label: "Pracownik",
      value: (
        <Popover>
          <PopoverTrigger className="hover:cursor-pointer">
            {employee.nameIC}
          </PopoverTrigger>
          <PopoverContent>
            <table>
              <tbody>
                <tr>
                  <td className="text-left font-bold pr-3">Roblox:</td>
                  <td className="text-left">
                    <Suspense fallback="Ładowanie...">
                      <RobloxUsername robloxId={employee.robloxId} />
                    </Suspense>
                  </td>
                </tr>
                <tr>
                  <td className="text-left font-bold pr-3">Roblox ID:</td>
                  <td className="text-left">{employee.robloxId}</td>
                </tr>
                <tr>
                  <td className="text-left font-bold pr-3">Discord ID:</td>
                  <td className="text-left">{employee.discordId}</td>
                </tr>
              </tbody>
            </table>
          </PopoverContent>
        </Popover>
      ),
    },
    {
      label: "Ranga",
      value: (
        <Badge
          style={{
            backgroundColor: employeeRankColor?.bg ?? "#5865F2",
            color: employeeRankColor?.text ?? "white",
          }}
        >
          {employee.employeeChanges[0].newRole}
        </Badge>
      ),
    },
    ...(academicTitle ?
      [{ label: "Tytuł Akademicki", value: academicTitle }]
    : []),
    {
      label: "Status",
      value: (
        <IsActiveBadge
          style={employeeStatusBadge().style as "Green" | "Blue" | "Red"}
          value={employeeStatusBadge().value}
        />
      ),
    },
  ];

  return (
    <>
      {/* Desktop / tablet: horizontal table */}
      <table className="hidden sm:table max-w-200 w-full self-center">
        <thead>
          <tr>
            {rows.map((row) => (
              <th key={row.label} className="text-center align-bottom">
                {row.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {rows.map((row) => (
              <td key={row.label} className="text-center">
                {row.value}
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      {/* Mobile: transposed vertical key/value layout */}
      <dl className="sm:hidden w-full divide-y rounded-md border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 px-3 py-2"
          >
            <dt className="text-left font-medium text-muted-foreground">
              {row.label}
            </dt>
            <dd className="text-right">{row.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
