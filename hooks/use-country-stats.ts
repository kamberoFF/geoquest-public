// ============================================================================
// PER-COUNTRY STATS HOOK
// ============================================================================
//
// PURPOSE:
// Computes travel statistics scoped to a single country by filtering
// already-cached data from useTrips() and useCountriesData().
// No additional Supabase calls — fully client-side.
//
// USAGE:
// ```tsx
// const stats = useCountryStats("FR", "France");
//
// console.log(stats.tripsCount);          // 3
// console.log(stats.totalDays);           // 18
// console.log(stats.visitedCities);       // [{ city: "Paris", admin: "Île-de-France" }, ...]
// console.log(stats.totalCitiesInCountry); // 1200
// ```
//
// ============================================================================

import { type DisputedTerritoryKey } from "@/constants/regions";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { cities, disputedCities } from "@/db/schema";
import { useLocale } from "@/hooks/use-locale";
import { useCountriesData } from "@/queries/useCountries";
import { useTrips } from "@/queries/useTrips";
import { inclusiveDurationDays } from "@/utils/dates";
import { createLogger } from "@/utils/logger";
import {
    getEffectiveCountryIso3Set,
    normalizeTripCountryRecord,
    normalizeVisitedPlace,
} from "@/utils/uk-normalization";
import { useQuery } from "@tanstack/react-query";
import { and, eq, inArray, sql } from "drizzle-orm";
import { drizzle, ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo } from "react";

const logger = createLogger("CountryStats");

// ============================================================================
// TYPES
// ============================================================================

export interface VisitedCity {
  city: string;
  admin: string | null;
  iso_a3: string | null;
}

export interface CountryStats {
  /** Number of trips that include this country */
  tripsCount: number;
  /** Total days spent across all trips to this country */
  totalDays: number;
  /** List of cities the user has visited in this country */
  visitedCities: VisitedCity[];
  /** Total number of cities in the local SQLite DB for this country */
  totalCitiesInCountry: number;
  /** Whether the country is marked as visited */
  isVisited: boolean;
  /** First visit date (earliest trip start_date) — ISO string or null */
  firstVisitDate: string | null;
  /** Most recent visit date (latest trip end_date) — ISO string or null */
  lastVisitDate: string | null;
  /** Loading state */
  isLoading: boolean;
  /** Error */
  error: Error | null;
  /** Refetches the underlying data */
  refetch: () => void;
}

// ============================================================================
// HELPERS
// ============================================================================

function countCitiesForCountry(
  db: ExpoSQLiteDatabase,
  codes: string[],
  disputedTerritoryPrefs: Record<DisputedTerritoryKey, string>,
): number {
  try {
    const normalizedCodes = Array.from(
      new Set(codes.map((code) => code.trim().toUpperCase()).filter(Boolean)),
    );

    if (normalizedCodes.length === 0) {
      return 0;
    }

    const result = db
      .select({ count: sql<number>`count(*)` })
      .from(cities)
      .where(inArray(cities.country_iso3, normalizedCodes))
      .all();

    let total = result[0]?.count ?? 0;

    for (const [territoryKey, pref] of Object.entries(disputedTerritoryPrefs)) {
      if (!normalizedCodes.includes(pref)) continue;

      const disputedResult = db
        .select({ count: sql<number>`count(*)` })
        .from(disputedCities)
        .where(
          and(
            eq(disputedCities.territory_key, territoryKey),
            eq(disputedCities.claimant_iso3, pref),
          ),
        )
        .all();

      total += disputedResult[0]?.count ?? 0;
    }

    return total;
  } catch (error) {
    logger.error("Error counting cities", error);
    return 0;
  }
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Computes per-country travel stats from already-cached query data.
 *
 * @param countryCode - ISO2 country code (e.g. "FR")
 * @param countryName - Full country name (e.g. "France")
 */
export function useCountryStats(
  countryCode: string,
  countryName: string,
): CountryStats {
  const {
    isVisited: checkIsVisited,
    normalizedPlaces,
    uniqueCountries,
    uniquePlacesQuery,
    isLoading: countriesLoading,
  } = useCountriesData();

  const {
    trips,
    isLoading: tripsLoading,
    error: tripsError,
    refetch: refetchTrips,
  } = useTrips();
  const { preferences } = useRegionPreferences();
  const { locale } = useLocale();

  // SQLite total city count
  const expoDb = useSQLiteContext();
  const db = useMemo<ExpoSQLiteDatabase>(() => drizzle(expoDb), [expoDb]);

  const normalizedCountryCode = countryCode.trim().toUpperCase();

  const targetIdentity = useMemo(
    () => ({
      name: countryName,
      iso_a2: normalizedCountryCode.length === 2 ? normalizedCountryCode : null,
      iso_a3: normalizedCountryCode.length === 3 ? normalizedCountryCode : null,
    }),
    [countryName, normalizedCountryCode],
  );

  const normalizedTargetCountryName = useMemo(
    () =>
      normalizeVisitedPlace(
        {
          ...targetIdentity,
          city: null,
        },
        preferences.ukMode,
        locale,
      ).name ?? countryName,
    [countryName, preferences.ukMode, targetIdentity, locale],
  );

  const normalizedTrips = useMemo(
    () =>
      trips.map((trip) => ({
        ...trip,
        country: normalizeTripCountryRecord(
          trip.country,
          preferences.ukMode,
          locale,
        ),
      })),
    [trips, preferences.ukMode, locale],
  );

  const effectiveIso3Set = useMemo(() => {
    const iso3Set = new Set(
      getEffectiveCountryIso3Set(targetIdentity, preferences.ukMode),
    );

    // Use ISO identity matching for uniqueCountries since names may be locale-resolved
    uniqueCountries.forEach((country) => {
      const isoMatch =
        (targetIdentity.iso_a3 && country.iso_a3 === targetIdentity.iso_a3) ||
        (!targetIdentity.iso_a3 &&
          targetIdentity.iso_a2 &&
          country.iso_a2 === targetIdentity.iso_a2);
      if (isoMatch && country.iso_a3) {
        iso3Set.add(country.iso_a3);
      }
    });

    // normalizedTrips.country.name comes from Supabase (English); apply same ISO-first
    // pattern for consistency and to guard against future localization of trip records
    normalizedTrips.forEach((trip) => {
      const tripIso3 = trip.country.iso_a3?.trim().toUpperCase() ?? "";
      const tripIso2 = trip.country.iso_a2?.trim().toUpperCase() ?? "";
      const isoMatch =
        (targetIdentity.iso_a3 && tripIso3 === targetIdentity.iso_a3) ||
        (!targetIdentity.iso_a3 &&
          targetIdentity.iso_a2 &&
          tripIso2 === targetIdentity.iso_a2);
      if (isoMatch && trip.country.iso_a3) {
        iso3Set.add(trip.country.iso_a3);
      } else if (
        !isoMatch &&
        trip.country.name === normalizedTargetCountryName &&
        trip.country.iso_a3
      ) {
        // Final fallback: name match for rows without ISO code
        iso3Set.add(trip.country.iso_a3);
      }
    });

    return Array.from(iso3Set);
  }, [
    normalizedTargetCountryName,
    normalizedTrips,
    preferences.ukMode,
    targetIdentity,
    uniqueCountries,
  ]);

  const effectiveIso3Lookup = useMemo(
    () => new Set(effectiveIso3Set),
    [effectiveIso3Set],
  );

  const matchesTargetCountry = useCallback(
    (identity: { iso_a3?: string | null; name?: string | null }) => {
      const iso3 = identity.iso_a3?.trim().toUpperCase() ?? "";

      if (iso3 && effectiveIso3Lookup.has(iso3)) {
        return true;
      }

      return (identity.name ?? "") === normalizedTargetCountryName;
    },
    [effectiveIso3Lookup, normalizedTargetCountryName],
  );

  const totalCitiesQuery = useQuery({
    queryKey: [
      "country-stats",
      "total-cities",
      countryCode,
      countryName,
      preferences.ukMode,
      effectiveIso3Set.join("|"),
      preferences.disputedTerritories,
      locale,
    ],
    queryFn: () =>
      countCitiesForCountry(
        db,
        effectiveIso3Set,
        preferences.disputedTerritories,
      ),
    staleTime: Infinity,
    enabled: !!countryName,
  });

  // Filter trips for this country
  const countryTrips = useMemo(
    () => normalizedTrips.filter((trip) => matchesTargetCountry(trip.country)),
    [matchesTargetCountry, normalizedTrips],
  );

  // Calculate trip-based stats
  const { tripsCount, totalDays, firstVisitDate, lastVisitDate } =
    useMemo(() => {
      let days = 0;
      let earliest: string | null = null;
      let latest: string | null = null;

      countryTrips.forEach((trip) => {
        days += inclusiveDurationDays(trip.start_date, trip.end_date);

        if (!earliest || trip.start_date < earliest) {
          earliest = trip.start_date;
        }
        if (!latest || trip.end_date > latest) {
          latest = trip.end_date;
        }
      });

      return {
        tripsCount: countryTrips.length,
        totalDays: days,
        firstVisitDate: earliest,
        lastVisitDate: latest,
      };
    }, [countryTrips]);

  // Extract visited cities from unique places data, enriched with admin
  // region from the local SQLite cities/disputed_cities tables.
  // Admin lookup is keyed by city_id (stable identity) with name_en fallback
  // for legacy rows that predate the city_id field.
  const visitedCities = useMemo(() => {
    const citiesInCountry = normalizedPlaces.filter(
      (place) => !!place.city && matchesTargetCountry(place),
    );

    const seen = new Set<string>();
    const result: VisitedCity[] = [];

    // adminById: city_id → admin (identity-safe, priority lookup)
    const adminById = new Map<string, string>();
    // adminByNameEn: cities.name_en → admin (fallback for legacy city_id=null rows)
    const adminByNameEn = new Map<string, string>();

    try {
      if (effectiveIso3Set.length > 0) {
        const localCities = db
          .select({
            id: cities.id,
            name_en: cities.name_en,
            admin_en: cities.admin1_name_en,
            admin_bg: cities.admin1_name_bg,
          })
          .from(cities)
          .where(inArray(cities.country_iso3, effectiveIso3Set))
          .all();

        localCities.forEach((c) => {
          const admin = locale === "bg" ? c.admin_bg ?? c.admin_en : c.admin_en;
          if (admin) {
            if (c.id) adminById.set(c.id, admin);
            if (c.name_en) adminByNameEn.set(c.name_en, admin);
          }
        });

        // Disputed cities may also have city_ids referencing disputed_cities.id
        const localDisputedCities = db
          .select({
            id: disputedCities.id,
            admin_en: disputedCities.admin1_name_en,
            admin_bg: disputedCities.admin1_name_bg,
          })
          .from(disputedCities)
          .where(inArray(disputedCities.claimant_iso3, effectiveIso3Set))
          .all();

        localDisputedCities.forEach((c) => {
          const admin = locale === "bg" ? c.admin_bg ?? c.admin_en : c.admin_en;
          if (admin && c.id && !adminById.has(c.id)) {
            adminById.set(c.id, admin);
          }
        });
      }
    } catch {
      // Gracefully ignore — admin info is non-critical
    }

    citiesInCountry.forEach((place) => {
      // Use city_id as the dedup key when available (identity-safe);
      // fall back to city display string for legacy rows.
      const dedupeKey = place.city_id ?? place.city!;
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        const admin = place.city_id
          ? adminById.get(place.city_id) ??
            adminByNameEn.get(place.city!) ??
            null
          : adminByNameEn.get(place.city!) ?? null;
        result.push({ city: place.city!, admin, iso_a3: place.iso_a3 ?? null });
      }
    });

    // Sort alphabetically
    return result.sort((a, b) => a.city.localeCompare(b.city));
  }, [db, effectiveIso3Set, locale, matchesTargetCountry, normalizedPlaces]);

  const refetch = useCallback(() => {
    void Promise.all([
      uniquePlacesQuery.refetch(),
      refetchTrips(),
      totalCitiesQuery.refetch(),
    ]);
  }, [refetchTrips, totalCitiesQuery, uniquePlacesQuery]);

  return {
    tripsCount,
    totalDays,
    visitedCities,
    totalCitiesInCountry: totalCitiesQuery.data ?? 0,
    isVisited: checkIsVisited(
      normalizedTargetCountryName,
      effectiveIso3Set[0] ?? null,
    ),
    firstVisitDate,
    lastVisitDate,
    isLoading: countriesLoading || tripsLoading || totalCitiesQuery.isLoading,
    error:
      (uniquePlacesQuery.error as Error | null) ??
      (tripsError as Error | null) ??
      (totalCitiesQuery.error as Error | null) ??
      null,
    refetch,
  };
}
