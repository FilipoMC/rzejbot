import { requireEmployee } from "@/lib/auth";
import { isManager } from "@/lib/employee";
import { prisma } from "@/lib/prisma";
import { toPlain } from "@/lib/utils";
import { shiftNumberSchema } from "@shared/zod/shiftSchemas";
import { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { RaportZmianyComponent } from "../page";

async function getShiftReport(number: string) {
  "use cache: remote";
  cacheTag("all");
  cacheTag(`shiftReport:number:${number}`);
  cacheTag(`shiftReportEdit:number:${number}`);
  cacheLife("max");

  const res = await prisma.shiftReport.findFirst({
    where: {
      shift: { shiftNumber: number },
    },
    select: {
      approved: true,
      cohost: true,
      shift: { select: { shiftNumber: true, id: true, host: true } },
    },
  });

  if (!res) {
    return null;
  }

  cacheTag(`shiftReport:id:${res.shift.id}`);
  cacheTag(`shiftReportEdit:id:${res.shift.id}`);

  return toPlain(res);
}

export default async function RaportZmiany(
  props: PageProps<"/zmiana/[shiftNumber]/raport/podglad">,
) {
  const { shiftNumber } = await props.params;

  const shiftNumberParsed = shiftNumberSchema.safeParse(shiftNumber);

  if (!shiftNumberParsed.success) {
    notFound();
  }

  const shiftReport = await getShiftReport(shiftNumberParsed.data);

  if (!shiftReport) {
    notFound();
  }

  const employee = await requireEmployee();

  const isShiftHost = shiftReport.shift.host.id === employee.id;

  const hasAccess =
    isShiftHost || isManager(employee.rank) || employee.role === "Dev";

  if (shiftReport.approved || !hasAccess) {
    redirect(`/zmiana/${shiftNumber}/raport`);
  }

  return RaportZmianyComponent({ shiftNumber, isPreview: true });
}

export async function generateMetadata({
  params,
}: PageProps<"/zmiana/[shiftNumber]/plan">): Promise<Metadata> {
  const { shiftNumber } = await params;

  return {
    title: `Podgląd raportu zmiany - ${shiftNumber.replace("-", "/")}`,
    description: `Podgląd raportu zmiany`,
    openGraph: {
      title: `Podgląd raportu zmiany - ${shiftNumber.replace("-", "/")}`,
      description: `Podgląd raportu zmiany`,
      siteName: "System teleinformatyczny ŻEJ",
    },
  };
}
