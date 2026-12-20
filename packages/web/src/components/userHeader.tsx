import "server-only";
import { SignOut } from "@/components/signOut";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { UserRound, Wrench } from "lucide-react";

export async function UserHeader() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return (
    <div className="flex items-center">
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

      <div className="mr-3 flex items-center">
        {(session.user.role === "Dev" || session.user.role === "Guest") && (
          <Tooltip>
            <TooltipTrigger>
              {session.user.role === "Dev" ?
                <Wrench className="h-4 w-4 ml-1" />
              : <UserRound className="h-4 w-4 ml-1" />}
            </TooltipTrigger>
            <TooltipContent>
              {session.user.role === "Dev" ? "Deweloper" : "Gość"}
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <SignOut />
    </div>
  );
}
