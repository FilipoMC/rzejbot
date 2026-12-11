"use server";

import { requireEmployee } from "@/lib/auth";
import { revalidateTag } from "next/cache";

export type ActionState = {
  status: string;
};

export async function devAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const employee = await requireEmployee();

  if (employee.role !== "Dev") {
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
        return { status: "" };
      }

      if (typeof cache !== "string" || !cache.trim()) {
        return { status: "invalid input" };
      }

      revalidateTag(format.replace("{}", cache), { expire: 0 });

      return { status: "" };
    }

    default:
      return { status: "unknown action" };
  }
}
