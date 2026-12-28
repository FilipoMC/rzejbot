"use client";

import { Prisma } from "@prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { useState } from "react";
import { Button } from "../ui/button";
import { ChevronsUp, ChevronsDown, ChevronDown, ChevronUp } from "lucide-react";
import FormatDate from "../formatDate";
import RichText from "../richText";
import Link from "next/link";

function LOA({
  loa,
}: {
  loa: Prisma.LOAGetPayload<{
    select: {
      approvedBy: {
        select: {
          nameIC: true;
          discordId: true;
        };
      };
      createdAt: true;
      endDate: true;
      id: true;
      reason: true;
      startDate: true;
      updatedAt: true;
    };
  }>;
}) {
  let tableRow;
  const [isOpen, setOpen] = useState(false);
  if (isOpen) {
    tableRow = (
      <TableRow>
        <TableCell className="flex">
          <ChevronUp
            className="hover:cursor-pointer w-5 select-none"
            onClick={() => setOpen(!isOpen)}
          />
        </TableCell>
        <TableCell colSpan={4}>
          <table>
            <tbody>
              <tr>
                <td className="text-left font-bold pr-3">ID</td>
                <td className="text-left">{loa.id}</td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Data Rozpoczęcia</td>
                <td className="text-left">
                  <FormatDate date={loa.startDate} format="dd.MM.yyyy" />
                </td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Data Zakończenia</td>
                <td className="text-left">
                  <FormatDate date={loa.endDate} format="dd.MM.yyyy" />
                </td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Zatwierdzone Przez</td>
                <td className="text-left">
                  {loa.approvedBy?.nameIC ?
                    <Link href={`/pracownik/${loa.approvedBy.discordId}/dane`}>
                      {loa.approvedBy.nameIC}
                    </Link>
                  : <span className="italic">Oczekuje na zatwierdzenie</span>}
                </td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3 align-top">Powód</td>
                <td className="text-left max-w-100 whitespace-break-spaces">
                  <RichText>{loa.reason || "*Brak powodu*"}</RichText>
                </td>
              </tr>
            </tbody>
          </table>
        </TableCell>
      </TableRow>
    );
  } else {
    tableRow = (
      <TableRow>
        <TableCell>
          <ChevronDown
            className="hover:cursor-pointer w-5 select-none"
            onClick={() => setOpen(!isOpen)}
          />
        </TableCell>
        <TableCell>{loa.id}</TableCell>
        <TableCell>
          <FormatDate date={loa.startDate} format="dd.MM.yyyy" />
        </TableCell>
        <TableCell>
          <FormatDate date={loa.endDate} format="dd.MM.yyyy" />
        </TableCell>
        <TableCell className="overflow-hidden text-ellipsis max-w-70">
          <RichText>{loa.reason}</RichText>
        </TableCell>
      </TableRow>
    );
  }

  return tableRow;
}

export function DisplayLoas({
  loas,
}: {
  loas: Prisma.LOAGetPayload<{
    select: {
      approvedBy: {
        select: {
          nameIC: true;
          discordId: true;
        };
      };
      createdAt: true;
      endDate: true;
      id: true;
      reason: true;
      startDate: true;
      updatedAt: true;
    };
  }>[];
}) {
  const loasMapped = loas.map((loa, idx) => {
    return <LOA key={idx} loa={loa} />;
  });

  const [isOpen, setOpen] = useState(false);
  return (
    <Collapsible open={isOpen} onOpenChange={setOpen}>
      <CollapsibleTrigger
        render={
          <Button variant={"outline"} className="flex max-w-200 w-full">
            <div className="grow"></div>
            <span className="self-center">Historia Urlopów</span>
            <div className="grow"></div>
            {isOpen ?
              <ChevronsUp />
            : <ChevronsDown />}
          </Button>
        }
      />
      <CollapsibleContent className="pt-2">
        {loasMapped.length === 0 ?
          <p className="text-center">
            <RichText>*Brak Danych*</RichText>
          </p>
        : <Table>
            <TableHeader>
              <TableRow noHover={true}>
                <TableHead className="mx-0 px-0"></TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Rozpoczęcie</TableHead>
                <TableHead>Zakończenie</TableHead>
                <TableHead>Powód</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loasMapped.length === 0 ?
                <p className="text-center">
                  <RichText>*Brak Danych*</RichText>
                </p>
              : loasMapped}
            </TableBody>
          </Table>
        }
      </CollapsibleContent>
    </Collapsible>
  );
}
