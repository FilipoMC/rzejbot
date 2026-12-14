import { prisma } from "@/lib/prisma";
import { toPlain } from "@/lib/utils";
import { shiftNumberSchema } from "@shared/zod/shiftSchemas";
import { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { PlanZmianyComponent } from "../page";
import { requireEmployee } from "@/lib/auth";
import { isManager } from "@/lib/employee";

async function getShiftPlan(number: string) {
  "use cache: remote";
  cacheTag("all");
  cacheTag(`shift:number:${number}`);
  cacheLife("max");
  const res = await prisma.shift.findFirst({
    where: {
      shiftNumber: number,
    },
    select: {
      approved: true,
      shiftNumber: true,
      id: true,
      host: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!res) {
    return null;
  }

  cacheTag(`shift:id:${res.id}`);

  return toPlain(res);
}

export default async function PlanZmiany(
  props: PageProps<"/zmiana/[shiftNumber]/plan/podglad">,
) {
  const { shiftNumber } = await props.params;

  const shiftNumberParsed = shiftNumberSchema.safeParse(shiftNumber);

  if (!shiftNumberParsed.success) {
    notFound();
  }

  const shift = await getShiftPlan(shiftNumberParsed.data);

  if (!shift) {
    notFound();
  }

  if (shift.approved) {
    redirect(`/zmiana/${shiftNumber}/plan`);
  }

  const employee = await requireEmployee();

  const isShiftHost = shift.host.id === employee.id;

  const hasAccess =
    isShiftHost || isManager(employee.rank) || employee.role === "Dev";

  if (!hasAccess) {
    notFound();
  }

  return PlanZmianyComponent({ shiftNumber, isPreview: true });
}

export async function generateMetadata({
  params,
}: PageProps<"/zmiana/[shiftNumber]/plan">): Promise<Metadata> {
  const { shiftNumber } = await params;

  return {
    title: `Podgląd planu zmiany - ${shiftNumber.replace("-", "/")}`,
    description: `Podgląd planu zmiany`,
    openGraph: {
      title: `Podgląd planu zmiany - ${shiftNumber.replace("-", "/")}`,
      description: `Podgląd planu zmiany`,
      siteName: "System teleinformatyczny ŻEJ",
    },
  };
}
