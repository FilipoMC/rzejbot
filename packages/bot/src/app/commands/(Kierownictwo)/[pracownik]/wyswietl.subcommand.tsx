import { displayEditEmpEmbed } from "@/app/components/employee/displayEditEmpEmbed";
import { ApiHelper } from "@/helper/apiHelper";
import {
  commandError,
  failedToExecute,
  loading,
} from "@/utils/commandResponses";
import { ChatInputCommand, CommandData } from "commandkit";
import { ApplicationCommandOptionType } from "discord.js";
import { ApiHelper } from "@/helper/apiHelper";
import { displayEditEmpEmbed } from "@/app/components/employee/displayEditEmpEmbed";
import { allRanks, rankGroups } from "@shared/config/ranks";
import { CustomCommandMetadata } from "@/types/commands";

export const command: CommandData = {
  name: "wyswietl",
  description: "Wyświetl informacje o danym pracowniku",
  options: [
    {
      name: "uzytkownik",
      description: "Osoba do wyświetlania informacji",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "ephemeral",
      description: "Czy wiadomość ma być ukryta po wysłaniu?",
      type: ApplicationCommandOptionType.Boolean,
    },
  ],
};

export const chatInput: ChatInputCommand = async ({ interaction }) => {
  await loading({
    interactionOrMsg: interaction,
    description: "Ładowanie karty pracownika",
    ephemeral: interaction.options.getBoolean("ephemeral", false) ?? true,
  });

  const user = interaction.options.getUser("uzytkownik", true);
  if (!("displayName" in user)) {
    return;
  }
  const employee = await ApiHelper.employee.find(user.id);
  if (employee.status !== "ok") {
    if (employee.status === "apiError" && employee.errorStatus === "notFound") {
      await failedToExecute({
        interactionOrMsg: interaction,
        description:
          "Wybrany użytkownik nie jest ani nie był pracownikiem ŻEJ.",
      });
    } else if (employee.status === "badArgument") {
      await failedToExecute({
        interactionOrMsg: interaction,
        description: String(employee.error),
      });
    } else {
      await commandError({
        interactionOrMsg: interaction,
        description: "Wystąpił błąd podczas komunikacji z serwerem.",
      });
    }
    return;
  }

  await displayEditEmpEmbed(
    user,
    employee.data,
    interaction.guild?.roles.cache.get(
      allRanks[employee.data.employeeChanges[0]!.newRole],
    )?.colors.primaryColor ?? "Blurple",
    interaction,
    false,
  );
  return;
};

export const metadata: CustomCommandMetadata = {
  skipLocalMiddleware: true,
  devSkipPermsCheck: true,
  permissions: {
    allowedRoles: [
      rankGroups["Personel Elektrowni"].id,
      rankGroups["Kierownictwo Elektrowni"].id,
    ],
  },
};
