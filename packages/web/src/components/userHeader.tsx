import "server-only";
import { SignOut } from "@/components/signOut";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/lib/auth";
import Link from "next/link";

export async function UserHeader() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Link href={`/pracownik/${session.user.id}/dane`} className="flex gap-2">
        <Avatar size="sm">
          <AvatarImage src={session.user.image ?? undefined} />
          <AvatarFallback>
            {session.user.name
              ?.split(" ")
              .map((v) => v[0])
              .join("")}
          </AvatarFallback>
        </Avatar>

        <div>{session.user.name}</div>
      </Link>

      <SignOut />
    </div>
  );
}
