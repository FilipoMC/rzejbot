"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { devAction } from "./actions";
import { Button } from "@/components/ui/button";

const initialState = { status: "" };

export function DevForm() {
  const [state, formAction, pending] = useActionState(devAction, initialState);

  return (
    <>
      {!state.status || state.status.startsWith("!") ?
        <div className="self-center px-5 py-1 rounded-lg text-center items-center flex flex-col justify-center">
          {state.status.replace("!", "").trim() || "wszystko jest ok"}
        </div>
      : <div className="bg-rose-700 text-white self-center px-5 py-1 rounded-lg text-center items-center flex flex-col justify-center">
          {state.status}
        </div>
      }
      <div className="h-3"></div>

      <fieldset disabled={pending} className="contents">
        <div>CACHE INVALIDATION</div>

        <form action={formAction} className="flex gap-2">
          <span>Zmiana number cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="shift:number:{}" />
          <Input
            type="text"
            name="cache"
            className="w-50"
            placeholder="shift number"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>Zmiana id cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="shift:id:{}" />
          <Input
            type="text"
            name="cache"
            className="w-50"
            placeholder="shift id"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>Zmiana raport number cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="shiftReport:number:{}" />
          <Input
            type="text"
            name="cache"
            className="w-50"
            placeholder="shift number"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>Zmiana raport id cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="shiftReport:id:{}" />
          <Input
            type="text"
            name="cache"
            className="w-50"
            placeholder="shift id"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>Employee Cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="employee:uniqueId:{}" />
          <Input
            type="text"
            name="cache"
            className="w-50"
            placeholder="emp (discord)? id"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>roblox cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="roblox-users" />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>Employees cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="employees" />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>all cache</span>
          <input type="hidden" name="action" value="invalidate-cache" />
          <input type="hidden" name="format" value="all" />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <br />
        <div>EMPLOYEE STUFF</div>

        <form action={formAction} className="flex gap-2">
          <span>change emp access</span>
          <input type="hidden" name="action" value="change-emp-access" />
          <Input
            type="text"
            name="emp"
            className="w-50"
            placeholder="discord id/nameic"
          />
          <Input
            type="text"
            name="state"
            className="w-50"
            placeholder="empty for false, anything true"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <br />
        <div>SHIFT STUFF</div>

        <form action={formAction} className="flex gap-2">
          <span>Shorten employees shift by x min</span>
          <input type="hidden" name="action" value="shorten-emp-shift" />
          <Input
            type="text"
            name="shiftnumber"
            className="w-50"
            placeholder="shift number"
          />
          <Input
            type="text"
            name="emp"
            className="w-60"
            placeholder="emp name ic or dc id"
          />
          <Input
            type="number"
            name="amount"
            className="w-20"
            defaultValue={1}
            placeholder="amount"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>change-um-plan-approval</span>
          <input type="hidden" name="action" value="change-um-plan-approval" />
          <Input
            type="text"
            name="shiftnumber"
            className="w-50"
            placeholder="shift number"
          />
          <Input
            type="text"
            name="state"
            className="w-50"
            placeholder="empty for false, anything true"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>change-employee-dose</span>
          <input type="hidden" name="action" value="change-employee-dose" />
          <Input
            type="text"
            name="shiftnumber"
            className="w-50"
            placeholder="shift number"
          />
          <Input
            type="text"
            name="emp"
            className="w-60"
            placeholder="emp name ic or dc id"
          />
          <Input type="text" name="dose" className="w-50" placeholder="dose" />
          <Input type="text" name="time" className="w-50" placeholder="time" />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>

        <form action={formAction} className="flex gap-2">
          <span>reset shift stations</span>
          <input type="hidden" name="action" value="reset-shift-stations" />
          <Input
            type="text"
            name="shiftnumber"
            className="w-50"
            placeholder="shift number"
          />
          <Button type="submit">wyslij</Button>
          <div className="grow"></div>
        </form>
      </fieldset>
    </>
  );
}
