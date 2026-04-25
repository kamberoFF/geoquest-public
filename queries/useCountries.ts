import { useAuth } from "@/context/AuthContext";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import type { UniqueCountry as UniquePlace } from "@/database.types";
import { cities, countries, disputedCities } from "@/db/schema";
import { useLocale } from "@/hooks/use-locale";
import * as CountryService from "@/services/countries-service";
import {
    filterRedundantSplitModeUkSovereignRows,
    getNormalizedCountryKey,
    getNormalizedVisitedPlaceKey,
    normalizeVisitedPlace,
    type NormalizedVisitedPlace,
} from "@/utils/uk-normalization";
import { useQuery } from "@tanstack/react-query";
import { inArray, sql } from "drizzle-orm";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo } from "react";

// Base query key prefix — used by mutations for prefix-based invalidation across all locale variants
const UNIQUE_PLACES_BASE_KEY = ["unique-places"] as const;

const fetchPlaces = () => CountryService.fetchAllPlaces();
const PLACES_STALE_TIME = 5 * 60 * 1000; // 5 minutes — prevent unnecessary refetches on tab focus

/** Exposes the base key for mutations that need prefix-based invalidation. */
export const uniquePlacesQueryOptions = { queryKey: UNIQUE_PLACES_BASE_KEY };

export const useUniquePlaces = () => {
  const { user, isLoading } = useAuth();
  const { locale } = useLocale();

  return useQuery({
    queryFn: fetchPlaces,
    staleTime: PLACES_STALE_TIME,
    // Locale-specific key so switching language triggers a fresh cache entry
    queryKey: [...UNIQUE_PLACES_BASE_KEY, locale],
    enabled: !isLoading && !!user,
  });
};

export function useIsVisited(name: string): boolean;
export function useIsVisited(name: string, city: string): boolean;
export function useIsVisited(
  name: string,
  iso_a3: string | null | undefined,
  iso_a2: string | null | undefined,
): boolean;
export function useIsVisited(
  name: string,
  cityOrIsoA3?: string | null,
  isoA2?: string | null,
) {
  const { isCityVisited, isVisited } = useCountriesData();

  if (isoA2 !== undefined) {
    return isVisited(name, cityOrIsoA3, isoA2);
  }

  return cityOrIsoA3 ? isCityVisited(name, cityOrIsoA3) : isVisited(name);
}

export const useCountriesData = () => {
  const { locale } = useLocale();
  const uniquePlacesQuery = useUniquePlaces();
  const { preferences } = useRegionPreferences();
  const expoDb = useSQLiteContext();
  const db = useMemo<ExpoSQLiteDatabase>(() => drizzle(expoDb), [expoDb]);

  // Raw normalized places — identity keys (normalizedCountryKey) computed from
  // Supabase data here. Keys remain stable across locale switches.
  const rawNormalizedPlaces = useMemo<NormalizedVisitedPlace<UniquePlace>[]>(
    () =>
      (uniquePlacesQuery.data ?? []).map((place) =>
        normalizeVisitedPlace(place, preferences.ukMode, locale),
      ),
    [uniquePlacesQuery.data, preferences.ukMode, locale],
  );

  // Filtered version of raw places used only for country-name iso3 collection.
  const rawNormalizedCountryPlaces = useMemo(
    () =>
      filterRedundantSplitModeUkSovereignRows(
        rawNormalizedPlaces,
        preferences.ukMode,
      ),
    [rawNormalizedPlaces, preferences.ukMode],
  );

  // Batch SQLite lookup: iso_a3 → locale-aware country name (both locales).
  // For "en": selects name_en. For "bg": COALESCE(name_bg, name_en).
  // Covers remote rows where name may have been stored in either locale.
  const countryNameMap = useMemo(() => {
    const iso3s = [
      ...new Set(
        [
          ...rawNormalizedCountryPlaces.map((p) => p.iso_a3),
          ...rawNormalizedCountryPlaces.map((p) => p.normalizedCountryKey),
        ].filter((x): x is string => !!x),
      ),
    ];

    if (iso3s.length === 0) return new Map<string, string>();

    try {
      const primaryField =
        locale === "bg" ? countries.name_bg : countries.name_en;
      const rows = db
        .select({
          iso_a3: countries.iso_a3,
          name: sql<
            string | null
          >`COALESCE(${primaryField}, ${countries.name_en})`,
        })
        .from(countries)
        .where(inArray(countries.iso_a3, iso3s))
        .all();

      return new Map(
        rows
          .filter(
            (r): r is { iso_a3: string; name: string } =>
              !!r.iso_a3 && !!r.name,
          )
          .map((r) => [r.iso_a3, r.name]),
      );
    } catch {
      return new Map<string, string>();
    }
  }, [locale, rawNormalizedCountryPlaces, db]);

  // Batch SQLite lookup: city_id → locale-aware city name.
  // Checks both cities and disputed_cities tables.
  // Returns fallback to raw Supabase city string when city_id is not found.
  const cityNameMap = useMemo(() => {
    const cityIds = [
      ...new Set(
        rawNormalizedPlaces
          .map((p) => p.city_id)
          .filter((x): x is string => !!x),
      ),
    ];

    if (cityIds.length === 0) return new Map<string, string>();

    const result = new Map<string, string>();
    const primaryCityField = locale === "bg" ? cities.name_bg : cities.name_en;
    const primaryDisputedField =
      locale === "bg" ? disputedCities.name_bg : disputedCities.name_en;

    try {
      const cityRows = db
        .select({
          id: cities.id,
          name: sql<
            string | null
          >`COALESCE(${primaryCityField}, ${cities.name_en})`,
        })
        .from(cities)
        .where(inArray(cities.id, cityIds))
        .all();
      cityRows.forEach((r) => {
        if (r.id && r.name) result.set(r.id, r.name);
      });
    } catch {
      /* ignore — display falls back to remote city string */
    }

    try {
      const disputedRows = db
        .select({
          id: disputedCities.id,
          name: sql<
            string | null
          >`COALESCE(${primaryDisputedField}, ${disputedCities.name_en})`,
        })
        .from(disputedCities)
        .where(inArray(disputedCities.id, cityIds))
        .all();
      disputedRows.forEach((r) => {
        if (r.id && r.name && !result.has(r.id)) result.set(r.id, r.name);
      });
    } catch {
      /* ignore */
    }

    return result;
  }, [locale, rawNormalizedPlaces, db]);

  // Locale-aware normalized places — returned to consumers for display.
  // name and city are resolved to locale-appropriate strings where SQLite
  // identity (iso_a3, city_id) is available; falls back to Supabase strings.
  // normalizedCountryKey is preserved from rawNormalizedPlaces and is never
  // re-derived from the locale display strings.
  const normalizedPlaces = useMemo<NormalizedVisitedPlace<UniquePlace>[]>(
    () =>
      rawNormalizedPlaces.map((place) => ({
        ...place,
        name:
          (place.iso_a3 ? countryNameMap.get(place.iso_a3) : undefined) ??
          place.name,
        city: place.city_id
          ? cityNameMap.get(place.city_id) ?? place.city
          : place.city,
      })),
    [rawNormalizedPlaces, countryNameMap, cityNameMap],
  );

  const normalizedCountryPlaces = useMemo(
    () =>
      filterRedundantSplitModeUkSovereignRows(
        normalizedPlaces,
        preferences.ukMode,
      ),
    [normalizedPlaces, preferences.ukMode],
  );

  const uniqueCountries = useMemo(() => {
    const uniqueMap = new Map<
      string,
      {
        iso_a2: string;
        iso_a3: string;
        name: string;
        continent: string | null;
        normalizedCountryKey: string;
      }
    >();

    normalizedCountryPlaces.forEach((place) => {
      if (!place.iso_a2 || !place.iso_a3 || !place.name) return;
      const key = place.normalizedCountryKey;
      if (!uniqueMap.has(key)) {
        // When a constituent is grouped under a different sovereign key
        // (e.g. SCT grouped under GBR in unified mode), use sovereign
        // identity for the passport/visited-list entry.
        const isGroupedUnderSovereign = key !== place.iso_a3;
        uniqueMap.set(key, {
          iso_a2: isGroupedUnderSovereign ? "GB" : place.iso_a2,
          iso_a3: isGroupedUnderSovereign ? key : place.iso_a3,
          name: isGroupedUnderSovereign
            ? (countryNameMap.get(key) ?? place.name)
            : place.name,
          continent: place.continent ?? null,
          normalizedCountryKey: key,
        });
      }
    });

    return Array.from(uniqueMap.values());
  }, [normalizedCountryPlaces, countryNameMap]);

  const visitedPlaceKeys = useMemo(
    () =>
      new Set(
        normalizedPlaces
          ?.filter((entry) => !!entry.name)
          .map((entry) => getNormalizedVisitedPlaceKey(entry)) ?? [],
      ),
    [normalizedPlaces],
  );

  // city_id-keyed set for exact, locale-independent city lookup.
  // Populated from entries that carry a city_id; name-based fallback handles
  // legacy rows that pre-date city_id storage.
  const visitedCityIds = useMemo(
    () =>
      new Set(
        normalizedPlaces
          .map((p) => p.city_id)
          .filter((id): id is string => !!id),
      ),
    [normalizedPlaces],
  );

  const visitedCountryKeys = useMemo(
    () =>
      new Set(
        normalizedCountryPlaces
          ?.filter((entry) => !!entry.name)
          .map((entry) => entry.normalizedCountryKey) ?? [],
      ),
    [normalizedCountryPlaces],
  );

  const isVisited = useCallback(
    (countryName: string, iso_a3?: string | null, iso_a2?: string | null) =>
      visitedCountryKeys.has(
        getNormalizedCountryKey(
          {
            name: countryName,
            iso_a2,
            iso_a3,
          },
          preferences.ukMode,
        ),
      ),
    [preferences.ukMode, visitedCountryKeys],
  );

  const isCityVisited = useCallback(
    (
      countryName: string,
      cityName: string,
      iso_a3?: string | null,
      iso_a2?: string | null,
      cityId?: string | null,
    ) => {
      // Prefer exact id match — locale-independent and unambiguous.
      // Falls back to name-based for legacy rows without a city_id.
      if (cityId && visitedCityIds.has(cityId)) return true;
      return visitedPlaceKeys.has(
        getNormalizedVisitedPlaceKey(
          { name: countryName, city: cityName, iso_a2, iso_a3 },
          preferences.ukMode,
        ),
      );
    },
    [preferences.ukMode, visitedPlaceKeys, visitedCityIds],
  );

  return {
    normalizedPlaces,
    uniqueCountries,
    isVisited,
    isCityVisited,
    isLoading: uniquePlacesQuery.isLoading,
    uniquePlacesDataUpdatedAt: uniquePlacesQuery.dataUpdatedAt,
    uniquePlacesQuery,
  };
};
