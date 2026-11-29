"use client";

import FormatDate from "@/components/formatDate";
import FormatDateOrNA from "@/components/formatDateOrNA";
import { TableCell, TableRow } from "@/components/ui/table";
import { getShiftStations } from "@/lib/sharedDbActions";
import { DbActionData } from "@/types/dbActions";
import { ChevronsUpDown } from "lucide-react";
import { useState } from "react";

export default function StationRows({
  station,
  shortenStationName,
}: {
  station: DbActionData<ReturnType<typeof getShiftStations>>[number];
  shortenStationName?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  shortenStationName ??= true;

  if (station.operators.length === 1) {
    return (
      <TableRow>
        <TableCell className="px-0 mx-0"></TableCell>
        <TableCell className="text-center pl-0">
          <FormatDate date={station.operators[0].time} format="HH:mm" />
        </TableCell>
        <TableCell className="text-center">
          <span className="hidden sm:block">{station.station}</span>
          <span className="sm:hidden">
            {shortenStationName ?
              `${station.station.split(" ")[0][0]}. ${station.station.split(" ")[1]}`
            : station.station}
          </span>
        </TableCell>
        <TableCell className="text-center">
          <span className="hidden sm:block">
            {station.operators[0].employeeNameIC}
          </span>
          <span className="sm:hidden">
            {`${station.operators[0].employeeNameIC.split(" ")[0][0]}. ${station.operators[0].employeeNameIC.split(" ")[1]}`}
          </span>
        </TableCell>
        <TableCell className="text-center">
          {station.operators[0].mode?.replace("-", "—") ?? "N/A"}
        </TableCell>
        <TableCell className="text-center">
          {station.operators[0].rating?.replace("-", "—") ?? "N/A"}
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      <TableRow>
        <TableCell className="px-0 mx-0">
          <ChevronsUpDown
            className="w-5 text-muted-foreground/50 hover:cursor-pointer select-none"
            onClick={() => setIsOpen(!isOpen)}
          />
        </TableCell>
        <TableCell className="text-center pl-0">
          <FormatDateOrNA
            date={station.operators.at(-1)?.time ?? null}
            format="HH:mm"
          />
        </TableCell>
        <TableCell className="text-center pl-0">
          <span className="hidden sm:block">{station.station}</span>
          <span className="sm:hidden">
            {shortenStationName ?
              `${station.station.split(" ")[0][0]}. ${station.station.split(" ")[1]}`
            : station.station}
          </span>
        </TableCell>
        <TableCell className="text-center">
          <span className="hidden sm:block">
            {station.operators.at(-1)!.employeeNameIC}
          </span>
          <span className="sm:hidden">
            {`${station.operators.at(-1)!.employeeNameIC.split(" ")[0][0]}. ${station.operators.at(-1)!.employeeNameIC.split(" ")[1]}`}
          </span>
        </TableCell>
        <TableCell className="text-center">
          {station.operators.at(-1)!.mode?.replace("-", "—") ?? "N/A"}
        </TableCell>
        <TableCell className="text-center">
          {station.operators.at(-1)!.rating?.replace("-", "—") ?? "N/A"}
        </TableCell>
      </TableRow>

      {station.operators
        .toReversed()
        .slice(1)
        .map((operator, idx, { length }) => {
          return (
            isOpen && (
              <TableRow
                key={idx}
                className={`bg-muted/60 border-t-0 ${idx !== length - 1 ? "border-b-muted-foreground" : "border-b-0"}`}
              >
                <TableCell className="px-0 mx-0"></TableCell>
                <TableCell className="text-center pl-0">
                  <FormatDate date={operator.time} format="HH:mm" />
                </TableCell>
                <TableCell className="text-center pl-0">
                  <span className="hidden sm:block">{station.station}</span>
                  <span className="sm:hidden">
                    {shortenStationName ?
                      `${station.station.split(" ")[0][0]}. ${station.station.split(" ")[1]}`
                    : station.station}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="hidden sm:block">
                    {operator.employeeNameIC}
                  </span>
                  <span className="sm:hidden">
                    {`${operator.employeeNameIC.split(" ")[0][0]}. ${operator.employeeNameIC.split(" ")[1]}`}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  {operator.mode?.replace("-", "—") ?? "N/A"}
                </TableCell>
                <TableCell className="text-center">
                  {operator.rating?.replace("-", "—") ?? "N/A"}
                </TableCell>
              </TableRow>
            )
          );
        })}
    </>
  );
}
