import "server-only";
import { SignOut } from "@/components/signOut";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { UserRound, Wrench } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

function DeveloperIconDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <TooltipTrigger className="hover:cursor-pointer">
            <Wrench className="h-4 w-4 ml-1" />
          </TooltipTrigger>
        }
      />
      <DropdownMenuGroup>
        <DropdownMenuContent>
          <DropdownMenuLabel>Strony dla deweloperów</DropdownMenuLabel>
          <DropdownMenuItem render={<Link href="/dev">Dev actions</Link>} />
          <DropdownMenuItem
            render={<Link href="/dev/studio">Prisma Studio</Link>}
          />
        </DropdownMenuContent>
      </DropdownMenuGroup>
    </DropdownMenu>
  );
}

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
            {session.user.role === "Dev" ?
              <DeveloperIconDropdown />
            : <TooltipTrigger>
                <UserRound className="h-4 w-4 ml-1" />
              </TooltipTrigger>
            }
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
