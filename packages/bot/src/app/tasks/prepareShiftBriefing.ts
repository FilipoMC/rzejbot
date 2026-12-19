import { shiftEventName } from "@/config/script";
import { task } from "@commandkit/tasks";
import { GuildScheduledEventStatus } from "discord.js";
import { sendShiftManageEmbed } from "../components/zmiana/manageShiftEmbed/index";
import kv from "@/utils/kv";
import { kvKeys } from "@/config/other";

export interface PrepareShiftBriefingTaskData {
  shiftIdentifier: { number: string };
  guildId: string;
}

export default task<PrepareShiftBriefingTaskData>({
  name: "prepare-shift-briefing",
  async execute(ctx) {
    const { shiftIdentifier, guildId } = ctx.data;

    const shiftNumber = shiftIdentifier.number;

    const kvKey = kvKeys.taskCancelStatus.shift(shiftNumber);

    if (kv.get(kvKey)) {
      kv.delete(kvKey);
      return;
    }

    kv.set(kvKey, true);

    if (shiftNumber) {
      const guild = await ctx.client.guilds.fetch(guildId);
      const event = (await guild.scheduledEvents.fetch()).find(
        (ev) => ev.name === shiftEventName(shiftNumber),
      );
      await event
        ?.setStatus(GuildScheduledEventStatus.Active)
        .catch(() => null);
    }

    await sendShiftManageEmbed({
      shiftIdentifier,
      client: ctx.client,
    });

    kv.delete(kvKey);
  },
});
