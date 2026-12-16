import { ApiHelper } from "@/helper/apiHelper";
import { ApiHelperReturnData, ApiHelperReturnType } from "@/types/apiHelper";
import {
  failedToExecute,
  commandError,
  commandSuccess,
  loading,
} from "@/utils/commandResponses";
import {
  Button,
  ButtonKit,
  Logger,
  OnButtonKitClick,
  OnModalKitSubmit,
} from "commandkit";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  time,
  TimestampStyles,
} from "discord.js";
import { displayEditEmpEmbed } from "./displayEditEmpEmbed";
import { allRanks } from "@shared/config/ranks";
import { CommandkitBullshitHandler } from "@/utils/classes/bullshitHandler";
import { Tuple } from "@shared/types/utils";

const CommandkitBtnBSHandler = new CommandkitBullshitHandler();

export function listEmployeeLoasHandler(
  employee: ApiHelperReturnData<typeof ApiHelper.employee.find>,
  originalInteraction: ChatInputCommandInteraction,
): OnButtonKitClick {
  return async (interaction) => {
    await interaction.deferUpdate();
    const res = await ApiHelper.employee.loa.listForEmployee(
      employee.discordId,
    );
    Logger.debug("1");
    if (res.status !== "ok") {
      Logger.debug("2");
      if (res.status == "apiError" && res.errorStatus == "notFound") {
        await failedToExecute({
          interactionOrMsg: interaction,
          description: res.error,
          ephemeral: true,
        });
        return;
      } else {
        await commandError({
          interactionOrMsg: interaction,
          description: res.error?.toString(), // TODO: double check what this does
          ephemeral: true,
        });
        return;
      }
    }
    Logger.debug("3");

    const loas = res.data;
    const formatted: string[] = [];
    for (const loa of loas) {
      formatted.push(
        [
          `**ID: ${loa.id}**`,
          `> Data Rozpoczęcia: ${time(loa.startDate, TimestampStyles.ShortDateMediumTime)}`,
          `> Data Zakończenia: ${time(loa.endDate, TimestampStyles.ShortDateMediumTime)}`,
          `> ${loa.approvedBy ? `Zatwierdzone przez: <@${loa.approvedBy.discordId}>` : "**Oczekuje na zatwierdzenie**"}`,
          `> Powód: ${loa.reason}`,
        ].join("\n"),
      );
    }
    Logger.debug("4");

    const pages = formatted.reduce<string[][]>((prev, current) => {
      const currentChunk = prev[prev.length - 1];

      if (!currentChunk || currentChunk.length === 5) {
        prev.push([current]);
      } else {
        currentChunk.push(current);
      }

      return prev;
    }, []);
    Logger.debug("5");

    await managePages(pages, employee, originalInteraction);
    Logger.debug("6");
  };
}

async function managePages(
  pages: string[][],
  employee: ApiHelperReturnData<typeof ApiHelper.employee.find>,
  interaction: ChatInputCommandInteraction,
) {
  const user = await interaction.client.users.fetch(employee.discordId);
  let currentPage = 0;

  const buttons: Tuple<ButtonKit, 3> = [
    <Button
      customId={`loaReturn-${interaction.user.id}`}
      onClick={async (itx) => {
        await itx.deferUpdate();
        displayEditEmpEmbed(
          user,
          employee,
          interaction.guild?.roles.cache.get(
            allRanks[employee.employeeChanges[0]!.newRole],
          )?.colors.primaryColor ?? "Blurple",
          interaction,
          false,
        );
      }}
      style={ButtonStyle.Danger}
    >
      Powrót
    </Button>,
    <Button
      customId="prev"
      // emoji={"⬅️"}
      style={ButtonStyle.Primary}
      onClick={async (itx) => {
        await itx.deferUpdate();
        prevPage();
      }}
    >
      ⬅️
    </Button>,
    <Button
      customId="next"
      // emoji={"➡️"}
      style={ButtonStyle.Primary}
      onClick={async (itx) => {
        await itx.deferUpdate();
        nextPage();
      }}
    >
      ➡️
    </Button>,
  ];
  CommandkitBtnBSHandler.replaceOldCollector(
    `listLoa-${employee.discordId}`,
    buttons,
  );

  const row = new ActionRowBuilder<ButtonKit>().addComponents(buttons);
  if (pages.length === 0) {
    currentPage = -1;
    await displayPage();
    return;
  }

  async function prevPage() {
    if (currentPage === 0) {
      currentPage = pages.length - 1;
    } else {
      currentPage--;
    }
    await displayPage();
  }

  async function nextPage() {
    if (currentPage + 1 === pages.length) {
      currentPage = 0;
    } else {
      currentPage++;
    }
    await displayPage();
  }

  displayPage();
  async function displayPage() {
    Logger.debug([pages, pages[currentPage]]);
    const embed = new EmbedBuilder()
      .setTitle(
        `${employee.nameIC} - Urlopy (strona ${currentPage + 1} z ${pages.length})`,
      )
      .setDescription(
        currentPage === -1 ? "*Brak Danych*" : (
          (pages[currentPage]?.join("\n\n") ?? "")
        ),
      );

    await interaction.editReply({
      embeds: [embed],
      components: [currentPage === -1 ? row : row.setComponents(buttons[0])],
    });
  }
}
