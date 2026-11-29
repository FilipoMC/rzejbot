import { auth, getCurrentEmployee, requireEmployee } from "@/lib/auth";

export default async function Yes() {
  return <div>{JSON.stringify(await requireEmployee())}</div>;
}

export const instant = false;
