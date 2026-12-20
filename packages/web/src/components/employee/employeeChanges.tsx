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
import FormatDateOrNA from "../formatDateOrNA";
import { sharedConfig } from "@shared/config/config";
import RichText from "../richText";

function EmployeeChange({
  employeeChange,
  prettyChangeType,
}: {
  employeeChange: Prisma.EmployeeChangeGetPayload<{
    select: {
      id: true;
      type: true;
      newRole: true;
      reason: true;
      note: true;
      issuer: { omit: { robloxId: true } };
      createdAt: true;
      updatedAt: true;
    };
  }>;
  prettyChangeType: string;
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
                <td className="text-left font-bold pr-3">ID:</td>
                <td className="text-left">{employeeChange.id}</td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Typ:</td>
                <td className="text-left">{prettyChangeType}</td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Ranga:</td>
                <td className="text-left">{employeeChange.newRole}</td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3 align-top">Powód:</td>
                <td className="text-left whitespace-break-spaces">
                  <RichText>{employeeChange.reason}</RichText>
                </td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Komentarz:</td>
                <td className="text-left">
                  <RichText>{employeeChange.note || "*Brak*"}</RichText>
                </td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Wystawione Przez:</td>
                <td className="text-left">{employeeChange.issuer.nameIC}</td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Stworzone:</td>
                <td className="text-left">
                  {
                    <FormatDate
                      date={employeeChange.createdAt}
                      format="dd.MM.yyyy HH:mm"
                    />
                  }
                </td>
              </tr>
              <tr>
                <td className="text-left font-bold pr-3">Ostatnia Zmiana:</td>
                <td className="text-left">
                  {
                    <FormatDateOrNA
                      date={employeeChange.updatedAt}
                      format="dd.MM.yyyy HH:mm"
                    />
                  }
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
        <TableCell>{employeeChange.id}</TableCell>
        <TableCell>{prettyChangeType}</TableCell>
        <TableCell>{employeeChange.newRole}</TableCell>
        <TableCell className="overflow-hidden text-ellipsis max-w-40">
          {employeeChange.reason}
        </TableCell>
      </TableRow>
    );
  }

  return tableRow;
}

export function DisplayEmployeeChanges({
  employeeChanges,
}: {
  employeeChanges: Prisma.EmployeeChangeGetPayload<{
    select: {
      id: true;
      type: true;
      newRole: true;
      reason: true;
      note: true;
      issuer: { omit: { robloxId: true } };
      createdAt: true;
      updatedAt: true;
    };
  }>[];
}) {
  const empChangesMapped = employeeChanges.map((change, idx) => {
    return (
      <EmployeeChange
        key={idx}
        employeeChange={change}
        prettyChangeType={
          sharedConfig.changeType[
            change.type as keyof typeof sharedConfig.changeType
          ].prettyName
        }
      />
    );
  });

  const [isOpen, setOpen] = useState(false);
  return (
    <Collapsible open={isOpen} onOpenChange={setOpen}>
      <CollapsibleTrigger
        render={
          <Button variant={"outline"} className="flex max-w-200 w-full">
            <div className="grow"></div>
            <span className="self-center">Historia Dyscyplinarna</span>
            <div className="grow"></div>
            {isOpen ?
              <ChevronsUp />
            : <ChevronsDown />}
          </Button>
        }
      />
      <CollapsibleContent>
        {empChangesMapped.length === 0 ?
          <p className="text-center">
            <RichText>*Brak Danych*</RichText>
          </p>
        : <Table>
            <TableHeader>
              <TableRow noHover={true}>
                <TableHead className="mx-0 px-0"></TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Typ</TableHead>
                <TableHead>Ranga</TableHead>
                <TableHead>Powód</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>{empChangesMapped}</TableBody>
          </Table>
        }
      </CollapsibleContent>
    </Collapsible>
  );
}
