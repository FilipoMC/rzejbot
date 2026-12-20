import { signOut } from "@/lib/auth";
import { SquareArrowRightExit } from "lucide-react";

export function SignOut() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut();
      }}
      className="w-5 h-5"
    >
      <button type="submit">
        <SquareArrowRightExit className="w-5 h-5 hover:cursor-pointer" />
      </button>
    </form>
  );
}
