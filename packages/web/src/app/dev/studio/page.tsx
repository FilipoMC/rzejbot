import { requireEmployee } from "@/lib/auth";
import { redirect } from "next/navigation";
import DevStudioClient from "./studio";
import { Metadata } from "next";

export default async function DevStudio() {
  const employee = await requireEmployee();

  if (employee.role !== "Dev") {
    redirect("/api/shifts/006");
  }

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh overflow-hidden">
      <DevStudioClient />
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Studio ŻEJ`,
    description: `Prisma Studio ŻEJ`,
  };
}
