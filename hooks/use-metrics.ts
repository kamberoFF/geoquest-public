// ============================================================================
// COUNTRY METRICS HOOK
// ============================================================================
//
// PURPOSE:
// Calculates travel statistics and metrics based on visited countries and trips.
// Provides insights like total countries, continents, trip durations, and rankings.
//
// USAGE:
// ```tsx
// const metrics = useCountryMetrics();
//
// console.log(metrics.totalCountries); // 25
// console.log(metrics.percentageOfWorld); // 12.8%
// console.log(metrics.topCountriesByVisits); // { 'US': 5, 'FR': 3 }
// ```
//
// ============================================================================

import { TOTAL_COUNTRIES, TOTAL_COUNTRIES_UK_SPLIT } from "@/constants/map";
import {
  TRANSCONTINENTAL_COUNTRIES,
  type TranscontinentalKey,
} from "@/constants/regions";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { useLocale } from "@/hooks/use-locale";
import type { Locale } from "@/lib/locale-preference";
import { useCountriesData } from "@/queries/useCountries";
import { useTrips } from "@/queries/useTrips";
import { resolveContinent } from "@/utils/countries";
import { getMonthAbbr, inclusiveDurationDays } from "@/utils/dates";
import {
  filterRedundantSplitModeUkSovereignRows,
  getNormalizedVisitedPlaceKey,
  normalizeTripCountryRecord,
} from "@/utils/uk-normalization";
import { useCallback, useMemo, useState } from "react";

// ============================================================================
// TYPES
// ============================================================================

interface CountryStats {
  normalizedCountryKey: string;
  countryCode: string;
  countryName: string;
  visitCount: number;
  totalDays: number;
}

interface CityStats {
  normalizedCountryKey: string;
  countryCode: string;
  countryName: string;
  cityName: string;
  visitCount: number;
  totalDays: number;
}

interface MetricCountryIdentity {
  iso_a2: string;
  iso_a3: string;
  name: string;
  normalizedCountryKey: string;
}

interface MetricCountryRecord extends MetricCountryIdentity {
  continent: string | null;
}

interface MetricPlaceRecord extends MetricCountryIdentity {
  city: string | null;
  city_id: string | null;
}

export interface UserMetrics {
  // Date range setters
  setStartDate: React.Dispatch<React.SetStateAction<string>>;
  setEndDate: React.Dispatch<React.SetStateAction<string>>;

  // Visited country names and data
  uniqueFilteredPlaces: MetricPlaceRecord[];
  uniqueFilteredCountries: MetricCountryRecord[];

  // Basic counts
  totalTrips: number;
  totalCountries: number;
  totalCities: number;
  totalContinents: number;

  // Percentages
  percentageOfWorld: number;

  // Duration stats
  totalDays: number;
  shortestTrip: number | null;
  longestTrip: number | null;
  averageTripDuration: number;

  // Rankings
  topCountriesByDuration: {
    countryCode: string;
    countryName: string;
    days: number;
    name: string;
    normalizedCountryKey: string;
  }[];
  topCountriesByVisits: {
    countryCode: string;
    countryName: string;
    visits: number;
    name: string;
    normalizedCountryKey: string;
  }[];
  topCitiesByDuration: {
    countryCode: string;
    cityName: string;
    days: number;
    countryName: string;
    normalizedCountryKey: string;
  }[];
  topCitiesByVisits: {
    countryCode: string;
    cityName: string;
    visits: number;
    countryName: string;
    normalizedCountryKey: string;
  }[];

  // Chart data
  tripsPerYear: { label: string; value: number }[];
  tripsPerMonth: { label: string; value: number }[];

  // Continent breakdown
  countriesPerContinent: Record<string, number>;
  mostVisitedContinent: string;

  // Loading states
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

type ChartPoint = { label: string; value: number };

function buildTripsPerYear(trips: { start_date: string }[]): ChartPoint[] {
  if (trips.length === 0) return [];

  const yearCounts: Record<string, number> = {};
  let minYear = Infinity;
  let maxYear = -Infinity;

  for (const trip of trips) {
    const year = new Date(trip.start_date).getFullYear();
    yearCounts[year] = (yearCounts[year] || 0) + 1;
    if (year < minYear) minYear = year;
    if (year > maxYear) maxYear = year;
  }

  const result: ChartPoint[] = [];
  for (let y = minYear; y <= maxYear; y++) {
    result.push({ label: y.toString(), value: yearCounts[y] || 0 });
  }
  return result;
}

function getLocalizedMonthNames(locale: string): string[] {
  return Array.from({ length: 12 }, (_, i) => getMonthAbbr(i, locale));
}

function buildTripsPerMonth(
  trips: { start_date: string }[],
  monthNames: string[],
): ChartPoint[] {
  const monthCounts: Record<number, number> = {};
  for (const trip of trips) {
    const month = new Date(trip.start_date).getMonth();
    monthCounts[month] = (monthCounts[month] || 0) + 1;
  }
  return monthNames.map((label, i) => ({
    label,
    value: monthCounts[i] || 0,
  }));
}

// ============================================================================
// CONTINENT LOCALE MAP
// ============================================================================

const CONTINENT_EN_TO_LOCALE: Record<string, Record<Locale, string>> = {
  Africa: { en: "Africa", bg: "Африка" },
  Asia: { en: "Asia", bg: "Азия" },
  Europe: { en: "Europe", bg: "Европа" },
  "North America": { en: "North America", bg: "Северна Америка" },
  "South America": { en: "South America", bg: "Южна Америка" },
  Oceania: { en: "Oceania", bg: "Океания" },
  Antarctica: { en: "Antarctica", bg: "Антарктида" },
};

// ============================================================================
// HOOK
// ============================================================================

function getEndOfToday(): string {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return today.toISOString();
}

export function useCountryMetrics(): UserMetrics {
  const {
    uniqueCountries,
    normalizedPlaces,
    isLoading: countriesLoading,
    uniquePlacesQuery,
  } = useCountriesData();
  const tripsQuery = useTrips();
  const { isLoading: tripsLoading, trips } = tripsQuery;
  const { preferences } = useRegionPreferences();
  const { locale } = useLocale();

  const refetch = useCallback(async () => {
    await Promise.all([uniquePlacesQuery.refetch(), tripsQuery.refetch()]);
  }, [uniquePlacesQuery, tripsQuery]);

  const allPlaces = normalizedPlaces;

  const [startDate, setStartDate] = useState<string>(
    new Date("1967-01-01").toISOString(),
  );
  const [endDate, setEndDate] = useState<string>(() => getEndOfToday());

  const rangeStart = useMemo(() => new Date(startDate), [startDate]);
  const rangeEnd = useMemo(() => new Date(endDate), [endDate]);

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const tripStart = new Date(trip.start_date);
      const tripEnd = new Date(trip.end_date);
      // Include trip if it overlaps with the selected date range
      return tripStart <= rangeEnd && tripEnd >= rangeStart;
    });
  }, [trips, rangeStart, rangeEnd]);

  const normalizedFilteredTrips = useMemo(
    () =>
      filteredTrips.map((trip) => ({
        ...trip,
        country: normalizeTripCountryRecord(
          trip.country,
          preferences.ukMode,
          locale,
        ),
      })),
    [filteredTrips, preferences.ukMode, locale],
  );

  const filteredPlaces = useMemo(() => {
    return allPlaces.filter((place) => {
      // Check if this place is part of any filtered trip
      const hasMatchingTrip = normalizedFilteredTrips.some(
        (trip) =>
          trip.country.normalizedCountryKey === place.normalizedCountryKey &&
          (!place.city ||
            // Identity-safe city match: prefer city_id when both sides have it.
            // For legacy rows (city_id = null on either side), fall back to the
            // raw Supabase city string which is identical on both sides for the
            // same record (legacy places always have city_id = null on both).
            (place.city_id && trip.country.city_id
              ? place.city_id === trip.country.city_id
              : trip.country.city === place.city)),
      );

      if (hasMatchingTrip) return true;

      // Fallback for manually added places (no trips)
      if (!place.created_at) return true;
      const visitedAt = new Date(place.created_at);
      return visitedAt >= rangeStart && visitedAt <= rangeEnd;
    });
  }, [allPlaces, normalizedFilteredTrips, rangeStart, rangeEnd]);

  const filteredCountryPlaces = useMemo(
    () =>
      filterRedundantSplitModeUkSovereignRows(
        filteredPlaces,
        preferences.ukMode,
      ),
    [filteredPlaces, preferences.ukMode],
  );

  const uniqueFilteredPlaces = useMemo(() => {
    const uniqueMap = new Map<string, MetricPlaceRecord>();

    filteredCountryPlaces.forEach((place) => {
      if (!place.iso_a2 || !place.iso_a3 || !place.name) {
        return;
      }

      const key = getNormalizedVisitedPlaceKey(place);
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, {
          iso_a2: place.iso_a2,
          iso_a3: place.iso_a3,
          name: place.name,
          city: place.city ?? null,
          city_id: place.city_id ?? null,
          normalizedCountryKey: place.normalizedCountryKey,
        });
      }
    });

    return Array.from(uniqueMap.values());
  }, [filteredCountryPlaces]);

  const uniqueFilteredCountries = useMemo(() => {
    const filteredCountryKeys = new Set(
      filteredCountryPlaces.map((entry) => entry.normalizedCountryKey),
    );

    return uniqueCountries.filter((country) =>
      filteredCountryKeys.has(country.normalizedCountryKey),
    );
  }, [uniqueCountries, filteredCountryPlaces]);

  // Map city_id -> locale-aware city display name, derived from allPlaces
  // (which carry locale-resolved city names from queries/useCountries).
  // Used to produce locale-correct city names in rankings from trip rows.
  const cityDisplayByCityId = useMemo(() => {
    const map = new Map<string, string>();
    allPlaces.forEach((p) => {
      if (p.city_id && p.city) map.set(p.city_id, p.city);
    });
    return map;
  }, [allPlaces]);

  // Map normalizedCountryKey -> locale-aware country name, derived from
  // uniqueFilteredCountries (which already carry locale-resolved names).
  const countryDisplayByKey = useMemo(() => {
    const map = new Map<string, string>();
    uniqueFilteredCountries.forEach((c) =>
      map.set(c.normalizedCountryKey, c.name),
    );
    return map;
  }, [uniqueFilteredCountries]);

  const isLoading = countriesLoading || tripsLoading;
  const error =
    (uniquePlacesQuery.error as Error | null) ??
    (tripsQuery.error as Error | null) ??
    null;

  // ==========================================================================
  // CALCULATE METRICS
  // ==========================================================================

  const metrics = useMemo((): UserMetrics => {
    // Basic counts
    const totalTrips = filteredTrips.length;
    const totalCountries = uniqueFilteredCountries.length;
    const totalWorldCountries =
      preferences.ukMode === "split"
        ? TOTAL_COUNTRIES_UK_SPLIT
        : TOTAL_COUNTRIES;

    const totalCities = uniqueFilteredPlaces.filter(
      (place) => !!place.city,
    ).length;

    const continents = new Set<string>();
    const continentCounts: Record<string, number> = {};

    uniqueFilteredCountries.forEach((country) => {
      const iso3 = country.iso_a3 as TranscontinentalKey | null;
      const isTranscontinental =
        iso3 != null && iso3 in TRANSCONTINENTAL_COUNTRIES;

      let effectiveContinents: string[];
      if (isTranscontinental) {
        const realContinents = TRANSCONTINENTAL_COUNTRIES[
          iso3
        ].continents.filter((continent) => continent !== "Both");
        effectiveContinents = resolveContinent(
          iso3,
          realContinents,
          preferences.transcontinentalCountries,
          locale,
        );
      } else if (country.continent) {
        const localized =
          CONTINENT_EN_TO_LOCALE[country.continent]?.[locale] ??
          country.continent;
        effectiveContinents = [localized];
      } else {
        effectiveContinents = [];
      }

      for (const continent of effectiveContinents) {
        continents.add(continent);
        continentCounts[continent] = (continentCounts[continent] ?? 0) + 1;
      }
    });

    const mostVisitedContinent =
      Object.entries(continentCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ||
      "None";

    // Duration calculations
    let totalDays = 0;
    let shortestTrip: number | null = null;
    let longestTrip: number | null = null;

    const countryDurations = new Map<string, CountryStats>();
    const cityDurations = new Map<string, CityStats>();

    normalizedFilteredTrips.forEach((trip) => {
      const days = inclusiveDurationDays(trip.start_date, trip.end_date);
      totalDays += days;

      // Track shortest/longest
      if (shortestTrip === null || days < shortestTrip) {
        shortestTrip = days;
      }
      if (longestTrip === null || days > longestTrip) {
        longestTrip = days;
      }

      const countryKey = trip.country.normalizedCountryKey;
      // Prefer locale-aware display name from uniqueFilteredCountries;
      // fall back to whatever was stored in the trip row.
      const localeCountryName =
        countryDisplayByKey.get(countryKey) ?? trip.country.name;
      const countryStats = countryDurations.get(countryKey);

      if (countryStats) {
        countryStats.visitCount += 1;
        countryStats.totalDays += days;
      } else {
        countryDurations.set(countryKey, {
          normalizedCountryKey: countryKey,
          countryCode: trip.country.iso_a3,
          countryName: localeCountryName,
          visitCount: 1,
          totalDays: days,
        });
      }

      // City stats — use city_id-based key when available for stable
      // identity across locale switches; fall back to lowercased string.
      if (trip.country.city) {
        const tripCityId = trip.country.city_id ?? null;
        const cityKey = tripCityId
          ? `${countryKey}|city_id:${tripCityId}`
          : `${countryKey}|${trip.country.city.trim().toLowerCase()}`;
        // Resolve locale-aware city name from the SQLite-backed display map;
        // fall back to whatever was stored in the trip row.
        const localeCityName =
          (tripCityId ? cityDisplayByCityId.get(tripCityId) : undefined) ??
          trip.country.city;
        const cityStats = cityDurations.get(cityKey);

        if (cityStats) {
          cityStats.visitCount += 1;
          cityStats.totalDays += days;
        } else {
          cityDurations.set(cityKey, {
            normalizedCountryKey: countryKey,
            countryCode: trip.country.iso_a3,
            countryName: localeCountryName,
            cityName: localeCityName,
            visitCount: 1,
            totalDays: days,
          });
        }
      }
    });

    // Backfill manually-marked places that have no trip data.
    // These get visitCount: 1 with 0 days so they still appear in rankings.
    uniqueFilteredPlaces.forEach((entry) => {
      if (!countryDurations.has(entry.normalizedCountryKey)) {
        countryDurations.set(entry.normalizedCountryKey, {
          normalizedCountryKey: entry.normalizedCountryKey,
          countryCode: entry.iso_a3,
          countryName: entry.name, // locale-aware from normalizedPlaces
          visitCount: 1,
          totalDays: 0,
        });
      }

      if (entry.city) {
        // Use city_id-based key when available, consistent with trip accumulation.
        const cityKey = entry.city_id
          ? `${entry.normalizedCountryKey}|city_id:${entry.city_id}`
          : `${entry.normalizedCountryKey}|${entry.city.trim().toLowerCase()}`;
        if (!cityDurations.has(cityKey)) {
          cityDurations.set(cityKey, {
            normalizedCountryKey: entry.normalizedCountryKey,
            countryCode: entry.iso_a3,
            countryName: entry.name, // locale-aware
            cityName: entry.city, // locale-aware
            visitCount: 1,
            totalDays: 0,
          });
        }
      }
    });

    const averageTripDuration = totalTrips > 0 ? totalDays / totalTrips : 0;

    // Top countries by duration
    const topCountriesByDuration = Array.from(countryDurations.values())
      .sort((a, b) => {
        if (b.totalDays !== a.totalDays) return b.totalDays - a.totalDays;
        return a.countryName.localeCompare(b.countryName);
      })
      .slice(0, 3)
      .map((stats) => ({
        countryCode: stats.countryCode,
        countryName: stats.countryName,
        name: stats.countryName,
        days: stats.totalDays,
        normalizedCountryKey: stats.normalizedCountryKey,
      }));

    // Top countries by visits
    const topCountriesByVisits = Array.from(countryDurations.values())
      .sort((a, b) => {
        if (b.visitCount !== a.visitCount) return b.visitCount - a.visitCount;
        return a.countryName.localeCompare(b.countryName);
      })
      .slice(0, 3)
      .map((stats) => ({
        countryCode: stats.countryCode,
        countryName: stats.countryName,
        name: stats.countryName,
        visits: stats.visitCount,
        normalizedCountryKey: stats.normalizedCountryKey,
      }));

    // Top cities by duration
    const topCitiesByDuration = Array.from(cityDurations.values())
      .sort((a, b) => {
        if (b.totalDays !== a.totalDays) return b.totalDays - a.totalDays;
        return a.cityName.localeCompare(b.cityName);
      })
      .slice(0, 3)
      .map((stats) => {
        return {
          countryCode: stats.countryCode,
          countryName: stats.countryName,
          cityName: stats.cityName,
          days: stats.totalDays,
          normalizedCountryKey: stats.normalizedCountryKey,
        };
      });

    // Top cities by visits
    const topCitiesByVisits = Array.from(cityDurations.values())
      .sort((a, b) => {
        if (b.visitCount !== a.visitCount) return b.visitCount - a.visitCount;
        return a.cityName.localeCompare(b.cityName);
      })
      .slice(0, 3)
      .map((stats) => {
        return {
          countryCode: stats.countryCode,
          countryName: stats.countryName,
          cityName: stats.cityName,
          visits: stats.visitCount,
          normalizedCountryKey: stats.normalizedCountryKey,
        };
      });

    return {
      setStartDate,
      setEndDate,
      uniqueFilteredPlaces,
      uniqueFilteredCountries,
      totalTrips,
      totalCountries: uniqueFilteredCountries.length,
      totalCities,
      totalContinents: continents.size,
      percentageOfWorld: Math.floor(
        (totalCountries / totalWorldCountries) * 100,
      ),
      totalDays,
      shortestTrip,
      longestTrip,
      averageTripDuration,
      topCountriesByDuration,
      topCountriesByVisits,
      topCitiesByDuration,
      topCitiesByVisits,
      tripsPerYear: buildTripsPerYear(filteredTrips),
      tripsPerMonth: buildTripsPerMonth(
        filteredTrips,
        getLocalizedMonthNames(locale),
      ),
      countriesPerContinent: continentCounts,
      mostVisitedContinent,
      isLoading,
      error,
      refetch,
    };
  }, [
    filteredPlaces,
    uniqueFilteredPlaces,
    uniqueFilteredCountries,
    filteredTrips,
    normalizedFilteredTrips,
    preferences.transcontinentalCountries,
    preferences.ukMode,
    locale,
    isLoading,
    error,
    refetch,
    cityDisplayByCityId,
    countryDisplayByKey,
  ]);

  return metrics;
}
