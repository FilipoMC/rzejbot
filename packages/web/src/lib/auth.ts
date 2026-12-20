import { $Enums } from "@prisma/client";
import NextAuth, { DefaultSession } from "next-auth";
import Discord from "next-auth/providers/discord";
import { cacheLife, cacheTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { toPlain } from "./utils";

async function getEmployees() {
  "use cache: remote";

  cacheTag("all");
  cacheTag("employees");
  cacheLife("max");

  const employees = await prisma.employee.findMany({
    where: {
      OR: [{ active: true }, { role: "Guest" }],
    },
    include: {
      employeeChanges: {
        select: { newRole: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return toPlain(employees);
}

/**
 * @returns employee if it exists, null if it doesn't
 */
export async function getCurrentEmployee() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  return getEmployeeById(Number(session.user.id));
}

/**
 * @returns employee if it exists, never if it doesn't
 */
export async function requireEmployee() {
  const employee = await getCurrentEmployee();

  if (!employee) {
    redirect("/login");
  }

  return employee;
}

export async function getEmployeeByDiscordId(discordId?: string | null) {
  if (!discordId) {
    return null;
  }

  const employees = await getEmployees();

  const employee = employees.find((e) => e.discordId === discordId) ?? null;

  if (!employee) {
    return null;
  }

  return {
    ...employee,
    rank: employee.employeeChanges[0].newRole,
  };
}

export async function getEmployeeById(id?: number | null) {
  if (!id) {
    return null;
  }

  const employees = await getEmployees();

  const employee = employees.find((e) => e.id === id) ?? null;

  if (!employee) {
    return null;
  }

  return {
    ...employee,
    rank: employee.employeeChanges[0].newRole,
  };
}

async function getEmployeeForAuth(discordId?: string | null) {
  if (!discordId) {
    return null;
  }

  return await prisma.employee.findUnique({
    where: { discordId, active: true },
    select: {
      id: true,
      nameIC: true,
      role: true,
    },
  });
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Discord({
      authorization: { params: { scope: "identify" } },
      issuer: "https://discord.com",
    }),
  ],
  callbacks: {
    async jwt({ token, profile, account }) {
      if (!account) {
        return token;
      }

      const employee = await getEmployeeForAuth(profile?.id);
      if (employee) {
        token.employeeId = employee.id;
        token.nameIC = employee.nameIC;
        token.role = employee.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.employeeId.toString();
      session.user.name = token.nameIC;
      session.user.role = token.role ?? "User";
      session.user.image = token.picture;

      return session;
    },
    async signIn({ profile }) {
      const employee = await getEmployeeByDiscordId(profile?.id);

      return !!employee;
    },
  },
});
