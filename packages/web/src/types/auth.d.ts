import type { DefaultSession } from "next-auth";
import type { JWT as _JWT } from "next-auth/jwt";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      role: Role;
      image?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    picture?: string;
    nameIC: string;
    employeeId: number;
  }
}
