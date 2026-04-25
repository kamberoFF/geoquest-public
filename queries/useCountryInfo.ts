import type { UkMode } from "@/constants/regions";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import {
    cities,
    citiesFts,
    countries,
    countriesFts,
    disputedCities,
    disputedCitiesFts,
} from "@/db/schema";
import { useLocale } from "@/hooks/use-locale";
import type { Locale } from "@/lib/locale-preference";
import { MIN_SEARCH_LENGTH, PAGE_SIZE, PlaceInfo } from "@/types/CountriesInfo";
import { createLogger } from "@/utils/logger";
import {
    getNormalizedPlaceIdentityKey,
    getUkEffectiveIso3Set,
    isUkIdentity,
    normalizeUkDisplayIdentity,
    UK_CONSTITUENT_ISO3S,
    UK_SOVEREIGN_NAME,
} from "@/utils/uk-normalization";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { and, eq, inArray, notInArray, or, sql } from "drizzle-orm";
import { drizzle, ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo, useState } from "react";

const logger = createLogger("CountryInfo");

type DatabaseStatus = "initializing" | "ready" | "error";

type SearchPage = {
  data: PlaceInfo[];
  hasMore: boolean;
  nextOffset: number;
};

type RawPlaceInfo = PlaceInfo & {
  parent_sovereign_id: string | null;
};

function buildPage(results: PlaceInfo[]): SearchPage {
  const hasMore = results.length > PAGE_SIZE;
  const data = hasMore ? results.slice(0, PAGE_SIZE) : results;

  return {
    data,
    hasMore,
    nextOffset: data.length,
  };
}

function createSafeFtsPrefixQuery(input: string): string | null {
  const tokens = input.match(/[\p{L}\p{N}]+/gu);

  if (!tokens || tokens.length === 0) {
    return null;
  }

  return tokens.map((token) => `${token.toLowerCase()}*`).join(" ");
}

function getErrorMessage(error: unknown): string | null {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return null;
}

function normalizePlaceRows(
  rows: RawPlaceInfo[],
  ukMode: UkMode,
  locale: Locale,
): PlaceInfo[] {
  return rows.map((row) => {
    const normalizedRow = normalizeUkDisplayIdentity(row, ukMode, locale);
    const { parent_sovereign_id: _parentSovereignId, ...place } = normalizedRow;

    // City rows must retain their constituent nation's iso_a3.
    // normalizeUkDisplayIdentity maps SCT/ENG/etc → GBR in unified mode, which
    // is correct for display but would corrupt mutation payloads: the iso_a3
    // stored in Supabase would be 'GBR' instead of 'SCT', so switching to
    // split mode later would not resolve Glasgow → Scotland.
    // country_name is intentionally left as the display-normalized value
    // ('United Kingdom' in unified mode) since normalizeVisitedPlace and
    // normalizeTripCountryRecord key on iso_a3, not country_name.
    if (row.place_type === "city") {
      place.iso_a3 = row.iso_a3;
    }

    // Ensure the English write-path name is always the sovereign name for UK
    // unified-mode rows, regardless of what display name was set.
    if (ukMode === "unified" && isUkIdentity(row)) {
      place.country_name_en = UK_SOVEREIGN_NAME;
    }

    return place;
  });
}

function dedupePlaces(rows: PlaceInfo[]): PlaceInfo[] {
  const seen = new Set<string>();

  return rows.filter((row) => {
    const key = getNormalizedPlaceIdentityKey(row);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function getCountryFields(locale: Locale) {
  return {
    id: countries.id,
    place_type: sql<"country">`'country'`.as("place_type"),
    iso_a2: countries.iso_a2,
    iso_a3: countries.iso_a3,
    parent_sovereign_id: countries.parent_sovereign_id,
    country_name:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${countries.name_bg}, ${countries.name_en})`
        : countries.name_en,
    country_name_en: countries.name_en,
    continent:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${countries.continent_bg}, ${countries.continent_en})`
        : countries.continent_en,
    continent_en: countries.continent_en,
    city_name: sql<string | null>`NULL`.as("city_name"),
    city_name_en: sql<string | null>`NULL`.as("city_name_en"),
    admin: sql<string | null>`NULL`.as("admin"),
    lat: sql<number | null>`NULL`.as("lat"),
    lng: sql<number | null>`NULL`.as("lng"),
  };
}

function getCityFields(locale: Locale) {
  return {
    id: cities.id,
    place_type: sql<"city">`'city'`.as("place_type"),
    iso_a2: cities.country_iso2,
    iso_a3: cities.country_iso3,
    parent_sovereign_id: cities.parent_sovereign_id,
    country_name:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${countries.name_bg}, ${countries.name_en})`
        : countries.name_en,
    country_name_en: countries.name_en,
    continent:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${countries.continent_bg}, ${countries.continent_en})`
        : countries.continent_en,
    continent_en: countries.continent_en,
    city_name:
      locale === "bg"
        ? sql<string | null>`COALESCE(${cities.name_bg}, ${cities.name_en})`
        : cities.name_en,
    city_name_en: cities.name_en,
    admin:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${cities.admin1_name_bg}, ${cities.admin1_name_en})`
        : cities.admin1_name_en,
    lat: cities.lat,
    lng: cities.lng,
    population: cities.population,
  };
}

function getDisputedCityFields(locale: Locale) {
  return {
    id: disputedCities.id,
    place_type: sql<"city">`'city'`.as("place_type"),
    iso_a2: countries.iso_a2,
    iso_a3: disputedCities.claimant_iso3,
    parent_sovereign_id: countries.parent_sovereign_id,
    country_name:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${countries.name_bg}, ${countries.name_en})`
        : countries.name_en,
    country_name_en: countries.name_en,
    continent:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${countries.continent_bg}, ${countries.continent_en})`
        : countries.continent_en,
    continent_en: countries.continent_en,
    city_name:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${disputedCities.name_bg}, ${disputedCities.name_en})`
        : disputedCities.name_en,
    city_name_en: disputedCities.name_en,
    admin:
      locale === "bg"
        ? sql<
            string | null
          >`COALESCE(${disputedCities.admin1_name_bg}, ${disputedCities.admin1_name_en})`
        : disputedCities.admin1_name_en,
    lat: disputedCities.lat,
    lng: disputedCities.lng,
    population: disputedCities.population,
    territory_key: disputedCities.territory_key,
  };
}

function buildDisputedPrefsFilter(prefs: Record<string, string>) {
  return Object.entries(prefs).map(([key, claimant]) =>
    and(
      eq(disputedCities.territory_key, key),
      eq(disputedCities.claimant_iso3, claimant),
    ),
  );
}

function queryCountries(
  db: ExpoSQLiteDatabase,
  query: string,
  offset: number,
  ukMode: UkMode,
  locale: Locale,
): SearchPage {
  try {
    const limit = PAGE_SIZE + 1;
    const ukExclude = ukMode === "split" ? ["GBR"] : [...UK_CONSTITUENT_ISO3S];
    let results: RawPlaceInfo[];

    if (!query || query.length < MIN_SEARCH_LENGTH) {
      results = db
        .select(getCountryFields(locale))
        .from(countries)
        .where(notInArray(countries.iso_a3, ukExclude))
        .limit(limit)
        .offset(offset)
        .all() as RawPlaceInfo[];
    } else {
      const ftsQuery = createSafeFtsPrefixQuery(query);

      if (!ftsQuery) {
        return { data: [], hasMore: false, nextOffset: offset };
      }

      results = db
        .select(getCountryFields(locale))
        .from(countriesFts)
        .innerJoin(countries, sql`${countries}.rowid = ${countriesFts.rowid}`)
        .where(
          and(
            sql`${countriesFts} MATCH ${ftsQuery}`,
            notInArray(countries.iso_a3, ukExclude),
          ),
        )
        .limit(limit)
        .offset(offset)
        .all() as RawPlaceInfo[];
    }

    return buildPage(normalizePlaceRows(results, ukMode, locale));
  } catch (error) {
    logger.error("Error querying countries:", error);
    throw error instanceof Error
      ? error
      : new Error("Failed to load countries.");
  }
}

function queryCities(
  db: ExpoSQLiteDatabase,
  query: string,
  offset: number,
  disputedTerritoryPrefs: Record<string, string>,
  ukMode: UkMode,
  locale: Locale,
): SearchPage {
  if (!query || query.length < MIN_SEARCH_LENGTH) {
    return { data: [], hasMore: false, nextOffset: 0 };
  }

  try {
    const ftsQuery = createSafeFtsPrefixQuery(query);

    if (!ftsQuery) {
      return { data: [], hasMore: false, nextOffset: 0 };
    }

    const limit = PAGE_SIZE + 1;

    const regularResults = db
      .select(getCityFields(locale))
      .from(citiesFts)
      .innerJoin(cities, sql`${cities}.rowid = ${citiesFts.rowid}`)
      .innerJoin(countries, eq(countries.iso_a3, cities.country_iso3))
      .where(sql`${citiesFts} MATCH ${ftsQuery}`)
      .limit(limit)
      .offset(offset)
      .orderBy(sql`${cities.population} DESC`)
      .all() as RawPlaceInfo[];

    // Include disputed cities on the first page only
    if (offset === 0) {
      const prefConditions = buildDisputedPrefsFilter(disputedTerritoryPrefs);

      if (prefConditions.length > 0) {
        const disputedResults = db
          .select(getDisputedCityFields(locale))
          .from(disputedCitiesFts)
          .innerJoin(
            disputedCities,
            sql`${disputedCities}.rowid = ${disputedCitiesFts.rowid}`,
          )
          .innerJoin(
            countries,
            eq(countries.iso_a3, disputedCities.claimant_iso3),
          )
          .where(
            and(
              sql`${disputedCitiesFts} MATCH ${ftsQuery}`,
              or(...prefConditions),
            ),
          )
          .all() as RawPlaceInfo[];

        if (disputedResults.length > 0) {
          const combined = [...disputedResults, ...regularResults];
          combined.sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
          return buildPage(normalizePlaceRows(combined, ukMode, locale));
        }
      }
    }

    return buildPage(normalizePlaceRows(regularResults, ukMode, locale));
  } catch (error) {
    logger.error("Error querying cities:", error);
    throw error instanceof Error ? error : new Error("Failed to load cities.");
  }
}

function queryCitiesForCountry(
  db: ExpoSQLiteDatabase,
  countryIso3: string,
  query: string,
  offset: number,
  disputedTerritoryPrefs: Record<string, string>,
  ukMode: UkMode,
  locale: Locale,
): SearchPage {
  try {
    const limit = PAGE_SIZE + 1;
    const effectiveCountryIso3s = getUkEffectiveIso3Set(countryIso3, ukMode);

    if (effectiveCountryIso3s.length === 0) {
      return { data: [], hasMore: false, nextOffset: offset };
    }

    const cityCountryFilter =
      effectiveCountryIso3s.length === 1
        ? eq(cities.country_iso3, effectiveCountryIso3s[0])
        : inArray(cities.country_iso3, effectiveCountryIso3s);

    const disputedClaimantFilter =
      effectiveCountryIso3s.length === 1
        ? eq(disputedCities.claimant_iso3, effectiveCountryIso3s[0])
        : inArray(disputedCities.claimant_iso3, effectiveCountryIso3s);

    // Territory keys where this country is the preferred claimant
    const relevantTerritoryKeys = Object.entries(disputedTerritoryPrefs)
      .filter(([_, claimant]) => effectiveCountryIso3s.includes(claimant))
      .map(([key]) => key);

    let regularResults: RawPlaceInfo[];
    let disputedResults: RawPlaceInfo[] = [];

    if (query && query.length >= MIN_SEARCH_LENGTH) {
      const ftsQuery = createSafeFtsPrefixQuery(query);

      if (!ftsQuery) {
        return { data: [], hasMore: false, nextOffset: offset };
      }

      regularResults = db
        .select(getCityFields(locale))
        .from(citiesFts)
        .innerJoin(cities, sql`${cities}.rowid = ${citiesFts.rowid}`)
        .innerJoin(countries, eq(countries.iso_a3, cities.country_iso3))
        .where(and(sql`${citiesFts} MATCH ${ftsQuery}`, cityCountryFilter))
        .limit(limit)
        .offset(offset)
        .orderBy(sql`${cities.population} DESC`)
        .all() as RawPlaceInfo[];

      // Supplemental name-prefix LIKE query to catch spelling divergence (e.g. "Tehran" vs "Teheran")
      const likePrefix = query.slice(0, MIN_SEARCH_LENGTH).toLowerCase();
      const nameLikeResults = db
        .select(getCityFields(locale))
        .from(cities)
        .innerJoin(countries, eq(countries.iso_a3, cities.country_iso3))
        .where(
          and(
            cityCountryFilter,
            sql`LOWER(${cities.name_en}) LIKE ${likePrefix + "%"}`,
          ),
        )
        .orderBy(sql`${cities.population} DESC`)
        .limit(limit)
        .all() as RawPlaceInfo[];

      // Merge: name-match results take priority, then FTS results; dedup handled downstream
      const merged = [...nameLikeResults, ...regularResults];
      regularResults = merged.slice(0, limit);

      if (relevantTerritoryKeys.length > 0 && offset === 0) {
        disputedResults = db
          .select(getDisputedCityFields(locale))
          .from(disputedCitiesFts)
          .innerJoin(
            disputedCities,
            sql`${disputedCities}.rowid = ${disputedCitiesFts.rowid}`,
          )
          .innerJoin(
            countries,
            eq(countries.iso_a3, disputedCities.claimant_iso3),
          )
          .where(
            and(
              sql`${disputedCitiesFts} MATCH ${ftsQuery}`,
              disputedClaimantFilter,
            ),
          )
          .all() as RawPlaceInfo[];
      }
    } else {
      regularResults = db
        .select(getCityFields(locale))
        .from(cities)
        .innerJoin(countries, eq(countries.iso_a3, cities.country_iso3))
        .where(cityCountryFilter)
        .orderBy(sql`${cities.population} DESC`)
        .limit(limit)
        .offset(offset)
        .all() as RawPlaceInfo[];

      if (relevantTerritoryKeys.length > 0 && offset === 0) {
        disputedResults = db
          .select(getDisputedCityFields(locale))
          .from(disputedCities)
          .innerJoin(
            countries,
            eq(countries.iso_a3, disputedCities.claimant_iso3),
          )
          .where(
            and(
              disputedClaimantFilter,
              inArray(disputedCities.territory_key, relevantTerritoryKeys),
            ),
          )
          .orderBy(sql`${disputedCities.population} DESC`)
          .all() as RawPlaceInfo[];
      }
    }

    if (disputedResults.length > 0) {
      const combined = [...disputedResults, ...regularResults];
      combined.sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
      return buildPage(normalizePlaceRows(combined, ukMode, locale));
    }

    return buildPage(normalizePlaceRows(regularResults, ukMode, locale));
  } catch (error) {
    logger.error("Error querying cities for country:", error);
    throw error instanceof Error
      ? error
      : new Error("Failed to load cities for this country.");
  }
}

export function useCountryInfo() {
  const expoDb = useSQLiteContext();
  const db = useMemo<ExpoSQLiteDatabase>(() => drizzle(expoDb), [expoDb]);
  const { preferences } = useRegionPreferences();
  const { locale } = useLocale();

  const [countriesQuery, setCountriesQuery] = useState("");
  const [citiesQuery, setCitiesQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<{
    iso3: string;
    name: string;
  } | null>(null);
  const [citiesForCountryQuery, setCitiesForCountryQuery] = useState("");

  const dbCheck = useQuery({
    queryKey: ["country-info", "db-check"],
    queryFn: async () => {
      db.select({ id: countries.id }).from(countries).limit(1).all();
      return true;
    },
    retry: false,
    staleTime: Infinity,
  });

  const dbStatus: DatabaseStatus = dbCheck.isPending
    ? "initializing"
    : dbCheck.isError
    ? "error"
    : "ready";

  const dbError = dbCheck.isError
    ? "Database tables are missing or corrupted. Try restarting the app."
    : null;

  const countriesResult = useInfiniteQuery({
    queryKey: [
      "country-info",
      "countries",
      countriesQuery,
      preferences.ukMode,
      locale,
    ],
    queryFn: async ({ pageParam = 0 }) =>
      queryCountries(db, countriesQuery, pageParam, preferences.ukMode, locale),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) {
        return undefined;
      }

      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );

      return loadedCount;
    },
    enabled: dbStatus === "ready",
    staleTime: Infinity,
  });

  const citiesResult = useInfiniteQuery({
    queryKey: [
      "country-info",
      "cities",
      citiesQuery,
      preferences.ukMode,
      preferences.disputedTerritories,
      locale,
    ],
    queryFn: async ({ pageParam = 0 }) =>
      queryCities(
        db,
        citiesQuery,
        pageParam,
        preferences.disputedTerritories,
        preferences.ukMode,
        locale,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) {
        return undefined;
      }

      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );

      return loadedCount;
    },
    enabled: dbStatus === "ready" && citiesQuery.length >= MIN_SEARCH_LENGTH,
    staleTime: Infinity,
  });

  const countriesErrorMessage = countriesResult.isError
    ? getErrorMessage(countriesResult.error)
    : null;

  const citiesErrorMessage = citiesResult.isError
    ? getErrorMessage(citiesResult.error)
    : null;

  const citiesForCountryResult = useInfiniteQuery({
    queryKey: [
      "country-info",
      "cities-for-country",
      selectedCountry?.iso3 ?? null,
      selectedCountry?.name ?? null,
      citiesForCountryQuery,
      preferences.ukMode,
      preferences.disputedTerritories,
      locale,
    ],
    queryFn: async ({ pageParam = 0 }) => {
      if (!selectedCountry) {
        return { data: [], hasMore: false, nextOffset: 0 };
      }

      return queryCitiesForCountry(
        db,
        selectedCountry.iso3,
        citiesForCountryQuery,
        pageParam,
        preferences.disputedTerritories,
        preferences.ukMode,
        locale,
      );
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) {
        return undefined;
      }

      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );

      return loadedCount;
    },
    enabled: dbStatus === "ready" && !!selectedCountry,
    staleTime: Infinity,
  });

  const filteredCountries = useMemo(
    () =>
      dedupePlaces(
        countriesResult.data?.pages.flatMap((page) => page.data) ?? [],
      ),
    [countriesResult.data],
  );

  const filteredCities = useMemo(
    () =>
      dedupePlaces(citiesResult.data?.pages.flatMap((page) => page.data) ?? []),
    [citiesResult.data],
  );

  const citiesForCountry = useMemo(
    () =>
      dedupePlaces(
        citiesForCountryResult.data?.pages.flatMap((page) => page.data) ?? [],
      ),
    [citiesForCountryResult.data],
  );

  const selectCountry = useCallback((iso3: string, name: string) => {
    setSelectedCountry({ iso3, name });
    setCitiesForCountryQuery("");
  }, []);

  const clearSelectedCountry = useCallback(() => {
    setSelectedCountry(null);
    setCitiesForCountryQuery("");
  }, []);

  const loadMoreCountries = useCallback(() => {
    if (countriesResult.hasNextPage && !countriesResult.isFetchingNextPage) {
      countriesResult.fetchNextPage();
    }
  }, [countriesResult]);

  const loadMoreCities = useCallback(() => {
    if (citiesResult.hasNextPage && !citiesResult.isFetchingNextPage) {
      citiesResult.fetchNextPage();
    }
  }, [citiesResult]);

  const loadMoreCitiesForCountry = useCallback(() => {
    if (
      citiesForCountryResult.hasNextPage &&
      !citiesForCountryResult.isFetchingNextPage
    ) {
      citiesForCountryResult.fetchNextPage();
    }
  }, [citiesForCountryResult]);

  const isCountriesInitialLoading =
    dbStatus === "initializing" ||
    (dbStatus === "ready" && countriesResult.isPending);
  const isFetchingMoreCountries = countriesResult.isFetchingNextPage;

  const isCitiesInitialLoading =
    dbStatus === "initializing" ||
    (dbStatus === "ready" &&
      citiesQuery.length >= MIN_SEARCH_LENGTH &&
      citiesResult.isPending);

  const isCitiesForCountryInitialLoading =
    dbStatus === "initializing" ||
    (dbStatus === "ready" &&
      !!selectedCountry &&
      citiesForCountryResult.isPending);
  const isFetchingMoreCitiesForCountry =
    citiesForCountryResult.isFetchingNextPage;

  const citiesForCountryErrorMessage = citiesForCountryResult.isError
    ? citiesForCountryResult.error instanceof Error
      ? citiesForCountryResult.error.message
      : "Failed to load cities for this country."
    : null;

  return {
    dbStatus,
    dbError,
    countriesErrorMessage,
    citiesErrorMessage,

    filteredCountries,
    countriesQuery,
    setCountriesQuery,
    loadMoreCountries,
    refetchCountries: countriesResult.refetch,
    countriesHasMore: countriesResult.hasNextPage ?? false,
    isLoadingCountriesInitial: isCountriesInitialLoading,
    isFetchingMoreCountries,
    isLoadingCountries: isFetchingMoreCountries,
    countriesError: countriesResult.isError,

    filteredCities,
    citiesQuery,
    setCitiesQuery,
    loadMoreCities,
    refetchCities: citiesResult.refetch,
    citiesHasMore: citiesResult.hasNextPage ?? false,
    isLoadingCitiesInitial: isCitiesInitialLoading,
    isLoadingCities: citiesResult.isFetchingNextPage,
    citiesError: citiesResult.isError,

    citiesForCountry,
    citiesForCountryQuery,
    setCitiesForCountryQuery,
    selectCountry,
    clearSelectedCountry,
    loadMoreCitiesForCountry,
    citiesForCountryHasMore: citiesForCountryResult.hasNextPage ?? false,
    isLoadingCitiesForCountryInitial: isCitiesForCountryInitialLoading,
    isFetchingMoreCitiesForCountry,
    isLoadingCitiesForCountry: citiesForCountryResult.isFetching,
    citiesForCountryError: citiesForCountryResult.isError,
    citiesForCountryErrorMessage,
    selectedCountry,
  };
}
