import { rankGroups } from "@shared/config/ranks";

export function isUnitManager(rank: string) {
  return (rankGroups["Kierownictwo Bloków"].ranks as string[]).includes(rank);
}

export function isPlantManager(rank: string) {
  return (rankGroups["Kierownictwo Elektrowni"].ranks as string[]).includes(
    rank,
  );
}

export function isManager(rank: string) {
  return isUnitManager(rank) || isPlantManager(rank);
}
