import { kvKeys } from "@/config/other";
import { commandSuccess, failedToExecute } from "@/utils/commandResponses";
import kv from "@/utils/kv";
import { CommandData, MessageCommand } from "commandkit";

export const command: CommandData = {
  name: "tasks",
  description: "manage tasks",
};

export const message: MessageCommand = async (ctx) => {
  const { message } = ctx;
  const args = ctx.args();

  const keyNames = kvKeys.taskCancelStatus;

  if (args.length === 0) {
    await message.reply(Object.keys(keyNames).join("\n"));
    return;
  }

  if (args.length < 2 || args.length > 3) {
    await failedToExecute({
      interactionOrMsg: message,
      description:
        "podaj 2-3 argumenty: nazwa taska; action: uncancel/cancel; dodatkowe: to, co jest potrzebne do danego taska",
    });
    return;
  }

  const key = (
    keyNames as Record<string, (typeof keyNames)[keyof typeof keyNames]>
  )[args[0] ?? ""];
  if (!key) {
    await failedToExecute({
      interactionOrMsg: message,
      description: "niepoprawna nazwa taska",
    });
    return;
  }

  const action = args[1];
  if (!action || !["uncancel", "cancel"].includes(action)) {
    await failedToExecute({
      interactionOrMsg: message,
      description: "action to uncancel/cancel",
    });
    return;
  }

  let keyName: string;
  if (typeof key === "function") {
    const extra = args[2];
    if (!extra) {
      await failedToExecute({
        interactionOrMsg: message,
        description: "do tego taska potrzebne sa dodatkowe dane",
      });
      return;
    }

    keyName = key(extra);
  } else {
    keyName = key;
  }

  switch (action) {
    case "cancel":
      kv.set(keyName, true);
      break;
    case "uncancel":
      kv.delete(keyName);
      break;
  }

  await commandSuccess({ interactionOrMsg: message, description: undefined });
};
