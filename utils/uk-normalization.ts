import type { UkMode } from "@/constants/regions";
import type { Locale } from "@/lib/locale-preference";
import type { PlaceInfo } from "@/types/CountriesInfo";

const UK_SOVEREIGN_ISO2 = "GB";
const UK_SOVEREIGN_ISO3 = "GBR";
export const UK_SOVEREIGN_NAME = "United Kingdom";

const UK_COUNTRY_NAME_BY_LOCALE = {
  GBR: { en: UK_SOVEREIGN_NAME, bg: "Обединено кралство" },
  ENG: { en: "England", bg: "Англия" },
  SCT: { en: "Scotland", bg: "Шотландия" },
  WLS: { en: "Wales", bg: "Уелс" },
  NIR: { en: "Northern Ireland", bg: "Северна Ирландия" },
} as const;

type UkIso3 = keyof typeof UK_COUNTRY_NAME_BY_LOCALE;

const UK_CONSTITUENT_ISO3_SET = new Set(["ENG", "SCT", "WLS", "NIR"]);

const UK_NAME_TO_ISO3 = new Map<string, string>([
  ["united kingdom", UK_SOVEREIGN_ISO3],
  ["england", "ENG"],
  ["scotland", "SCT"],
  ["wales", "WLS"],
  ["northern ireland", "NIR"],
]);

type UkIdentity = {
  iso_a2?: string | null;
  iso_a3?: string | null;
  country_name?: string | null;
  parent_sovereign_id?: string | null;
};

type CountryIdentity = UkIdentity & {
  name?: string | null;
};

type CountryPlaceIdentity = CountryIdentity & {
  city?: string | null;
};

type NormalizedCountryParts = {
  iso_a2: string | null;
  iso_a3: string | null;
  name: string | null;
};

export const UK_CONSTITUENT_ISO3S = ["ENG", "SCT", "WLS", "NIR"] as const;
export const UK_RELATED_ISO3S = [
  UK_SOVEREIGN_ISO3,
  ...UK_CONSTITUENT_ISO3S,
] as const;

export type NormalizedVisitedPlace<T extends CountryPlaceIdentity> = Omit<
  T,
  "iso_a2" | "iso_a3" | "name"
> & {
  iso_a2: string | null;
  iso_a3: string | null;
  name: string | null;
  normalizedCountryKey: string;
};

export type NormalizedTripCountry<T extends CountryIdentity> = Omit<
  T,
  "iso_a2" | "iso_a3" | "name"
> & {
  iso_a2: string;
  iso_a3: string;
  name: string;
  normalizedCountryKey: string;
};

function normalizeCode(value?: string | null): string {
  return value?.trim().toUpperCase() ?? "";
}

function normalizeText(value?: string | null): string {
  return value?.trim().toLowerCase() ?? "";
}

function getCountryName(identity: CountryIdentity): string | null {
  return identity.name ?? identity.country_name ?? null;
}

function resolveUkIso3(identity: CountryIdentity): string {
  const iso3 = normalizeCode(identity.iso_a3);

  if (iso3 === UK_SOVEREIGN_ISO3 || UK_CONSTITUENT_ISO3_SET.has(iso3)) {
    return iso3;
  }

  const normalizedName = normalizeText(getCountryName(identity));
  const iso3FromName = UK_NAME_TO_ISO3.get(normalizedName);
  if (iso3FromName) {
    return iso3FromName;
  }

  if (normalizeCode(identity.parent_sovereign_id) === UK_SOVEREIGN_ISO3) {
    return iso3FromName ?? UK_SOVEREIGN_ISO3;
  }

  if (normalizeCode(identity.iso_a2) === UK_SOVEREIGN_ISO2) {
    return iso3FromName ?? UK_SOVEREIGN_ISO3;
  }

  return "";
}

function getNormalizedCountryParts(
  identity: CountryIdentity,
  ukMode: UkMode,
  locale: Locale = "en",
): NormalizedCountryParts {
  const countryName = getCountryName(identity);
  const ukIso3 = resolveUkIso3(identity);

  if (ukMode === "unified" && ukIso3) {
    return {
      iso_a2: UK_SOVEREIGN_ISO2,
      iso_a3: UK_SOVEREIGN_ISO3,
      name: UK_COUNTRY_NAME_BY_LOCALE.GBR[locale],
    };
  }

  if (ukIso3) {
    return {
      iso_a2: UK_SOVEREIGN_ISO2,
      iso_a3: ukIso3,
      name:
        UK_COUNTRY_NAME_BY_LOCALE[ukIso3 as UkIso3]?.[locale] ?? countryName,
    };
  }

  return {
    iso_a2: normalizeCode(identity.iso_a2) || null,
    iso_a3: normalizeCode(identity.iso_a3) || null,
    name: countryName,
  };
}

export function isUkConstituentIso3(
  value?: string | null,
): value is (typeof UK_CONSTITUENT_ISO3S)[number] {
  return UK_CONSTITUENT_ISO3_SET.has(normalizeCode(value));
}

export function isUkConstituentIdentity(
  identity: UkIdentity | CountryIdentity,
): boolean {
  return UK_CONSTITUENT_ISO3_SET.has(
    resolveUkIso3({ ...identity, name: getCountryName(identity) }),
  );
}

export function isUkIdentity(identity: UkIdentity | CountryIdentity): boolean {
  return resolveUkIso3({ ...identity, name: getCountryName(identity) }) !== "";
}

export function normalizeUkDisplayIdentity<T extends UkIdentity>(
  identity: T,
  ukMode: UkMode,
  locale: Locale = "en",
): T {
  if (ukMode !== "unified" || !isUkIdentity(identity)) {
    return identity;
  }

  const normalized = getNormalizedCountryParts(
    { ...identity, name: identity.country_name },
    ukMode,
    locale,
  );

  if (
    normalizeCode(identity.iso_a2) === normalized.iso_a2 &&
    normalizeCode(identity.iso_a3) === normalized.iso_a3 &&
    identity.country_name === normalized.name
  ) {
    return identity;
  }

  return {
    ...identity,
    iso_a2: normalized.iso_a2,
    iso_a3: normalized.iso_a3,
    country_name: normalized.name,
  };
}

export function getNormalizedCountryKey(
  identity: CountryIdentity,
  ukMode: UkMode,
): string {
  const normalized = getNormalizedCountryParts(identity, ukMode);
  const normalizedName = normalizeText(
    normalized.name ?? getCountryName(identity),
  );
  const normalizedIso =
    normalizeCode(normalized.iso_a3) || normalizeCode(normalized.iso_a2) || "";

  // Use ISO code alone when available — it's locale-independent and unique.
  // Mixing the display name into the key caused mismatches when callers passed
  // locale-aware names (e.g. "България") against Supabase-stored English names.
  if (normalizedIso) return normalizedIso;
  return normalizedName || "unknown";
}

export function getNormalizedVisitedPlaceKey(
  place:
    | (CountryPlaceIdentity & { normalizedCountryKey: string })
    | CountryPlaceIdentity,
  ukMode?: UkMode,
): string {
  const normalizedCountryKey =
    "normalizedCountryKey" in place
      ? place.normalizedCountryKey
      : getNormalizedCountryKey(place, ukMode ?? "split");

  return `${normalizedCountryKey}|${normalizeText(place.city)}`;
}

export function normalizeVisitedPlace<T extends CountryPlaceIdentity>(
  place: T,
  ukMode: UkMode,
  locale: Locale = "en",
): NormalizedVisitedPlace<T> {
  // Always resolve display parts at constituent level — store/display constituent
  // identity, use normalizedCountryKey solely for grouping.
  const displayParts = getNormalizedCountryParts(place, "split", locale);

  return {
    ...place,
    iso_a2: displayParts.iso_a2,
    iso_a3: displayParts.iso_a3,
    name: displayParts.name,
    normalizedCountryKey: getNormalizedCountryKey(place, ukMode),
  };
}

export function filterRedundantSplitModeUkSovereignRows<
  T extends CountryPlaceIdentity,
>(rows: readonly T[], ukMode: UkMode): T[] {
  if (ukMode !== "split") {
    return [...rows];
  }

  const hasUkConstituentRows = rows.some((row) => isUkConstituentIdentity(row));

  if (!hasUkConstituentRows) {
    return [...rows];
  }

  return rows.filter((row) => {
    if (normalizeText(row.city)) {
      return true;
    }

    return resolveUkIso3(row) !== UK_SOVEREIGN_ISO3;
  });
}

export function normalizeTripCountryRecord<
  T extends CountryIdentity & {
    iso_a2: string;
    iso_a3: string;
    name: string;
  },
>(country: T, ukMode: UkMode, locale: Locale = "en"): NormalizedTripCountry<T> {
  const normalized = getNormalizedCountryParts(country, ukMode, locale);

  return {
    ...country,
    iso_a2: normalized.iso_a2 ?? normalizeCode(country.iso_a2),
    iso_a3: normalized.iso_a3 ?? normalizeCode(country.iso_a3),
    name: normalized.name ?? country.name,
    normalizedCountryKey: getNormalizedCountryKey(country, ukMode),
  };
}

export function areEquivalentHistoricalUkRows(
  left: CountryIdentity,
  right: CountryIdentity,
  ukMode: UkMode,
): boolean {
  return ukMode === "unified" && isUkIdentity(left) && isUkIdentity(right);
}

export function getEffectiveCountryIso3Set(
  identity: CountryIdentity,
  ukMode: UkMode,
): string[] {
  const resolvedUkIso3 = resolveUkIso3(identity);

  if (ukMode === "unified" && resolvedUkIso3) {
    return [...UK_RELATED_ISO3S];
  }

  const normalizedIso3 = resolvedUkIso3 || normalizeCode(identity.iso_a3);
  return normalizedIso3 ? [normalizedIso3] : [];
}

export function getUkEffectiveIso3Set(
  iso3: string | null | undefined,
  ukMode: UkMode,
): string[] {
  return getEffectiveCountryIso3Set({ iso_a3: iso3 }, ukMode);
}

export function getNormalizedPlaceIdentityKey(
  place: Pick<
    PlaceInfo,
    | "place_type"
    | "iso_a3"
    | "country_name"
    | "city_name"
    | "admin"
    | "lat"
    | "lng"
    | "territory_key"
  >,
): string {
  return [
    place.place_type,
    place.territory_key ?? "",
    normalizeCode(place.iso_a3),
    normalizeText(place.country_name),
    normalizeText(place.city_name),
    normalizeText(place.admin),
    place.lat ?? "",
    place.lng ?? "",
  ].join("|");
}
