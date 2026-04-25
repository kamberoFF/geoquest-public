import * as Flags from "@/assets/flags";
import type { ComponentType } from "react";
import { SvgProps } from "react-native-svg";
import { toIso3CountryCode } from "./country-codes";

export const FLAGS: Record<string, ComponentType<SvgProps>> = Object.entries(
  Flags,
).reduce<Record<string, ComponentType<SvgProps>>>((map, [exportName, flag]) => {
  map[exportName.toUpperCase()] = flag;
  return map;
}, {});

export const getFlag4x3 = (countryCode?: string | null) => {
  const normalizedCode = countryCode?.trim().toUpperCase();

  if (!normalizedCode) {
    return null;
  }

  const directFlag = FLAGS[normalizedCode];

  if (directFlag) {
    return directFlag;
  }

  const iso3Code = toIso3CountryCode(normalizedCode);

  if (!iso3Code) {
    return null;
  }

  return FLAGS[iso3Code] ?? null;
};
