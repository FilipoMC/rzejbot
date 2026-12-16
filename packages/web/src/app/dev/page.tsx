import { requireEmployee } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DevForm } from "./form";

export default async function DevPanel() {
  const employee = await requireEmployee();

  if (employee.role !== "Dev") {
    redirect("/api/shifts/006");
  }

  return (
    <div className="flex flex-col gap-5 ml-5">
      <DevForm />
    </div>
  );
}
