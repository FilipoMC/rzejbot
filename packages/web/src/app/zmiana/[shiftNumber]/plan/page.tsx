import { ElectronicSigned } from "@/components/electronicSigned";
import FormatDate from "@/components/formatDate";
import RichText from "@/components/richText";
import RobloxUsername from "@/components/robloxUsername";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { requireEmployee } from "@/lib/auth";
import { getManagers } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { toPlain } from "@/lib/utils";
import { shiftNumberSchema } from "@shared/zod/shiftSchemas";
import { addMinutes } from "date-fns";
import { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function getShift(number: string) {
  "use cache: remote";
  cacheTag("all");
  cacheTag(`shift:number:${number}`);
  cacheLife("max");

  const res = await prisma.shift.findUnique({
    where: { shiftNumber: number },
    include: { host: true },
  });

  if (!res) {
    return null;
  }

  const managers = res.approved ? await getManagers(res.plannedDate) : null;

  cacheTag(`shift:id:${res.id}`);

  return toPlain({ ...res, managers });
}

export default async function PlanZmiany(
  props: PageProps<"/zmiana/[shiftNumber]/plan">,
) {
  const { shiftNumber } = await props.params;

  return PlanZmianyComponent({ shiftNumber });
}

export async function PlanZmianyComponent({
  shiftNumber,
  isPreview,
}: {
  shiftNumber: string;
  isPreview?: boolean;
}) {
  await requireEmployee();

  const shiftNumberParsed = shiftNumberSchema.safeParse(shiftNumber);

  if (!shiftNumberParsed.success) {
    notFound();
  }

  const shift = await getShift(shiftNumberParsed.data);

  if (!shift) {
    notFound();
  }

  if (!shift.approved && isPreview) {
    shift.approved = true;
  }

  if (!shift.approved) {
    notFound();
  }

  return (
    <div className="flex flex-col m-4 sm:m-10 text-base sm:text-lg [&_thead]:max-sm:text-sm">
      <h1 className="text-xl sm:text-3xl font-bold text-center">
        {isPreview ? "PODGLĄD PLANU ZMIANY" : "OGÓLNY PLAN ZMIANY"}
      </h1>
      <h2 className="text-lg sm:text-xl font-bold text-center">
        {isPreview ?
          "Podgląd nieopublikowanego planu zmiany"
        : <>
            Elektrowni Jądrowej im. <br /> Marii Skłodowskiej-Curie w Żarnowcu
          </>
        }
      </h2>
      <div className="h-10"></div>
      <table className="max-w-200 w-full self-center">
        <thead>
          <tr>
            <th className="text-center align-bottom">Numer zmiany</th>
            <th className="text-center align-bottom">
              Przydzielony Kierownik zmiany
            </th>
            <th className="text-center align-bottom">Dzień zmiany</th>
            <th className="text-center align-bottom min-[20rem]:min-w-11">
              Blok
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="text-center">{shift.shiftNumber}</td>
            <td className="text-center">
              <Popover>
                <PopoverTrigger>{shift.host.nameIC}</PopoverTrigger>
                <PopoverContent>
                  <table>
                    <tbody>
                      <tr>
                        <td className="text-left font-bold">Roblox:</td>
                        <td className="text-left">
                          {" "}
                          <Suspense fallback={"Ładowanie..."}>
                            <RobloxUsername robloxId={shift.host.robloxId} />
                          </Suspense>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </PopoverContent>
              </Popover>
            </td>
            <td className="text-center">
              <FormatDate date={shift.plannedDate} format="dd.MM.yyyy" />
            </td>
            <td className="text-center">{shift.unit}</td>
          </tr>
        </tbody>
      </table>
      <Separator className="my-10 max-w-200 self-center" />
      <table className="max-w-200 w-full self-center">
        <thead>
          <tr>
            <th className="text-center align-bottom">
              Planowana Godzina Rozpoczęcia Briefingu
            </th>
            <th className="text-center align-bottom">
              Planowana Godzina Rozpoczęcia Zmiany
            </th>
            <th className="text-center align-bottom">
              Planowana Godzina Zakończenia Zmiany
            </th>
            <th className="text-center align-bottom">
              Planowany Czas Trwania Zmiany
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="text-center">
              <FormatDate date={shift.plannedDate} format="HH:mm" />
            </td>
            <td className="text-center">
              <FormatDate
                date={addMinutes(
                  shift.plannedDate,
                  shift.plannedBriefingDuration,
                )}
                format="HH:mm"
              />
            </td>
            <td className="text-center">
              <FormatDate
                date={addMinutes(
                  shift.plannedDate,
                  shift.plannedBriefingDuration + shift.plannedDuration,
                )}
                format="HH:mm"
              />
            </td>
            <td className="text-center">{shift.plannedDuration} minut</td>
          </tr>
        </tbody>
      </table>
      <Separator className="my-10 max-w-200 self-center" />
      <div className="max-w-200 flex flex-col gap-3 self-center">
        <h2 className="text-lg sm:text-xl font-bold text-center">Cel Zmiany</h2>
        <p className="text-justify whitespace-pre-wrap">
          <RichText>{shift.shiftGoal}</RichText>
        </p>
      </div>
      <Separator className="my-10 max-w-200 self-center" />
      <div className="max-w-200 flex flex-col gap-3 self-center">
        <h2 className="text-lg sm:text-xl font-bold text-center">
          Instrukcje i Uwagi
        </h2>
        <p className="text-justify whitespace-pre-wrap">
          <RichText>{shift.notes}</RichText>
        </p>
      </div>

      {shift.managers && (
        <ElectronicSigned
          managers={shift.managers}
          approvedByUM={shift.approvedByUM}
        />
      )}
    </div>
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/zmiana/[shiftNumber]/plan">): Promise<Metadata> {
  const { shiftNumber } = await params;

  return {
    title: `Plan zmiany - ${shiftNumber.replace("-", "/")}`,
    description: `Ogólny plan zmiany Elektrowni Jądrowej w Żarnowcu`,
    openGraph: {
      title: `Plan zmiany - ${shiftNumber.replace("-", "/")}`,
      description: `Ogólny plan zmiany Elektrowni Jądrowej w Żarnowcu`,
      siteName: "System teleinformatyczny ŻEJ",
    },
  };
}
