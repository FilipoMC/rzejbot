"use client";

import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Badge } from "../ui/badge";
import { otherRanks, rankGroups } from "@shared/config/ranks";
import { ChevronsDown, ChevronsUp } from "lucide-react";
import RichText from "../richText";

const classNames = {
  // test server ranks
  "Główny Szkoleniowiec": null,
  Szkoleniowiec: null,
  "Szkoleniowiec Aplikujący": null,
  "Przewodniczący Komisji Marketingowej": null,
  "Członek Komisji Marketingowej": null,
  // Stopnie I Tytuły
  Profesor: null,
  "Doktor Habilitowany": null,
  Doktor: null,
  // Dodatkowe
  "Wielce Zasłużony Działacz ŻEJ": "bg-[#39e27f] text-black",
  "Zasłużony Działacz ŻEJ": "bg-[#2abe68] text-black",
  "Złoty Medal Dyrektora ŻEJ Za Wybitne Osiągnięcia dla Energetyki Jądrowej":
    "bg-[#f1c40f] text-black",
  "Złoty Medal Dyrektora ŻEJ Za Wybitne Osiągnięcia Naukowe":
    "bg-[#f1c40f] text-black",
  "Medal Dyrektora ŻEJ Za Wkład w Rozwój Elektrowni": "bg-[#c27c0e] text-white",
  "Odznaka Głównego Inżyniera ŻEJ Bezpieczny Rdzeń": "bg-[#7e5109] text-white",
  "Kierownik Zmiany": null,
} satisfies Record<keyof typeof otherRanks, string | null>;

export function AdditionalRolesCollapsible({
  groups,
  values,
}: {
  groups: Array<keyof typeof rankGroups>;
  values: Array<keyof typeof otherRanks>[];
}) {
  const groupMap = groups.map((group, idx) => {
    return (
      <Card key={idx}>
        <CardHeader>{group}</CardHeader>
        <CardContent className="flex flex-col gap-2 overflow-y-scroll scrollbar-none">
          {values[idx].map((v, idx) => (
            // TODO: make classNames[v] fit on small screens
            <Badge
              key={idx}
              className={
                classNames[v] ??
                "bg-primary text-primary-foreground [a]:hover:bg-primary/80"
              }
            >
              {v}
            </Badge>
          ))}
        </CardContent>
      </Card>
    );
  });

  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        render={
          <Button variant={"outline"} className="flex max-w-200 w-full">
            <div className="grow"></div>
            <span className="self-center">Medale, Komisje, i Inne</span>
            <div className="grow"></div>
            {open ?
              <ChevronsUp />
            : <ChevronsDown />}
          </Button>
        }
      />
      <CollapsibleContent className="pt-2">
        {groupMap.length === 0 ?
          <p className="text-center">
            <RichText>*Brak Danych*</RichText>
          </p>
        : groupMap}
      </CollapsibleContent>
    </Collapsible>
  );
}
