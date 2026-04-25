// ============================================================================
// Countries Service - Database operations for visited countries
// ============================================================================

import { type UkMode } from "@/constants/regions";
import {
    Country,
    CountryInsert,
    CountryUpdate,
    UniqueCountry,
} from "@/database.types";
import { getSupabaseClient } from "@/lib/supabase";
import { SUPABASE_TIMEOUT_MS, withTimeout } from "@/utils/errors";
import { createLogger } from "@/utils/logger";
import {
    UK_RELATED_ISO3S,
    areEquivalentHistoricalUkRows,
    isUkIdentity,
} from "@/utils/uk-normalization";

const NON_REMOVABLE_TRIP_CAUSES = new Set(["has_trip", "has_trip(s)"]);
const logger = createLogger("Countries");

type ToggleCountryResult =
  | { operation: "added"; result: Country }
  | { operation: "removed"; result: Country[] };

type CountryMatchOptions = {
  ukMode?: UkMode;
};

type CountryMatchTarget = {
  name: string;
  city?: string | null;
  iso_a2?: string | null;
  iso_a3?: string | null;
};

type LoadedCountryRecord = Pick<
  Country,
  "id" | "city" | "is_manual" | "iso_a2" | "iso_a3" | "name"
>;

export function normalizeCountryErrorCause(cause: unknown) {
  if (typeof cause !== "string") {
    return cause;
  }

  if (NON_REMOVABLE_TRIP_CAUSES.has(cause)) {
    return "has_trip";
  }

  return cause;
}

function shouldUseUnifiedUkMatching(
  target: CountryMatchTarget,
  ukMode: UkMode,
): boolean {
  return ukMode === "unified" && isUkIdentity(target);
}

function matchesCountryTarget(
  entry: LoadedCountryRecord,
  target: CountryMatchTarget,
  ukMode: UkMode,
): boolean {
  if (target.city && entry.city !== target.city) {
    return false;
  }

  if (shouldUseUnifiedUkMatching(target, ukMode)) {
    return areEquivalentHistoricalUkRows(entry, target, ukMode);
  }

  if (target.iso_a3 && entry.iso_a3) {
    return entry.iso_a3 === target.iso_a3;
  }

  return entry.name === target.name;
}

async function loadMatchingCountryRecords(
  target: CountryMatchTarget,
  ukMode: UkMode,
  operationLabel: string,
): Promise<LoadedCountryRecord[]> {
  const supabase = getSupabaseClient();

  let query = supabase
    .from("countries")
    .select("id, city, is_manual, iso_a2, iso_a3, name");

  if (shouldUseUnifiedUkMatching(target, ukMode)) {
    query = query.in("iso_a3", [...UK_RELATED_ISO3S]);
  } else {
    if (target.iso_a3) {
      query = query.eq("iso_a3", target.iso_a3);
    } else if (target.iso_a2) {
      query = query.eq("iso_a2", target.iso_a2);
    } else {
      query = query.eq("name", target.name);
    }
  }

  if (target.city) {
    query = query.eq("city", target.city);
  } else {
    query = query.is("city", null);
  }

  const { data, error } = await withTimeout(
    query,
    SUPABASE_TIMEOUT_MS,
    operationLabel,
  );

  if (error) {
    throw error;
  }

  return (data ?? []).filter((entry) =>
    matchesCountryTarget(entry, target, ukMode),
  );
}

// ============================================================================
// SERVICE FUNCTIONS
// ============================================================================

/**
 * Fetch all unique countries visited by the user, without pagination. Used for stats and country list generation.
 */
export async function fetchAllPlaces(): Promise<UniqueCountry[]> {
  logger.log("Fetching all places for user...");

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.from("v_unique_places").select(),
    SUPABASE_TIMEOUT_MS,
    "Fetch all places",
  );

  if (error) {
    logger.error("Fetch all failed:", error.message);
    throw error;
  }

  if (!data || data.length === 0) {
    logger.warn("Fetch all returned no data. Returning empty array.");
    return [];
  }

  logger.log(`Fetched ${data.length} unique places.`);

  return data;
}

/**
 * Add a country to user's visited list
 * @param params Country addition parameters
 */
export async function addCountry(params: CountryInsert): Promise<Country> {
  logger.log(
    `Adding: ${params.name}${
      params.type === "city" ? ` (${params.city})` : ""
    } for user ${params.user_id}`,
  );

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("countries")
      .insert({
        type: params.type,
        iso_a2: params.iso_a2,
        iso_a3: params.iso_a3,
        name: params.name,
        continent: params.continent,
        city: params.city,
        city_id: params.city_id ?? null,
        lat: params.lat,
        lng: params.lng,
        is_manual: params.is_manual,
        created_at: params.created_at,
        disputed_territory_id: params.disputed_territory_id,
      })
      .select()
      .single(),
    SUPABASE_TIMEOUT_MS,
    "Add country",
  );

  if (error) {
    logger.error(`Add failed for user ${params.user_id}:`, error.message);
    throw error;
  }

  if (!data) {
    logger.error(`Add failed for user ${params.user_id}: No data returned.`);
    throw new Error("Failed to add country: No data returned.", {
      cause: "no_data",
    });
  }

  logger.log(
    `Added: ${params.name}${
      params.type === "city" ? ` (${params.city})` : ""
    } for user ${params.user_id}`,
  );

  return data;
}

/**
 * Add a country to user's visited list
 * @param params Country addition parameters
 */
export async function editCountry(params: CountryUpdate): Promise<Country> {
  if (!params.id) {
    logger.error("Edit failed: Country ID is required.");
    throw new Error("Country ID is required for editing.", {
      cause: "missing_id",
    });
  }

  logger.log(
    `Editing: ${params.name}${
      params.type === "city" ? ` (${params.city})` : ""
    } for user ${params.user_id}`,
  );

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("countries")
      .update({
        type: params.type,
        iso_a2: params.iso_a2,
        iso_a3: params.iso_a3,
        name: params.name,
        continent: params.continent,
        city: params.city,
        city_id: params.city_id ?? null,
        lat: params.lat,
        lng: params.lng,
        is_manual: params.is_manual,
        created_at: params.created_at,
        disputed_territory_id: params.disputed_territory_id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select()
      .single(),
    SUPABASE_TIMEOUT_MS,
    `Edit country ${params.id}`,
  );

  if (error) {
    logger.error(`Edit failed for user ${params.user_id}:`, error.message);
    throw error;
  }

  if (!data) {
    logger.error(`Edit failed for user ${params.user_id}: No data returned.`);
    throw new Error("Failed to edit country: No data returned.", {
      cause: "no_data",
    });
  }

  logger.log(
    `Edited: ${params.name}${
      params.type === "city" ? ` (${params.city})` : ""
    } for user ${params.user_id}`,
  );

  return data;
}

/**
 * Removes a country (or city entry) from user's visited list
 * @param countryName Name of the country to remove
 * @param cityName Optional city name — if provided, removes only that city entry
 */
export async function removeCountry(
  countryName: string,
  cityName?: string | null,
  options?: CountryMatchOptions & { iso_a3?: string; iso_a2?: string },
): Promise<Country[]> {
  if (!countryName?.trim()) {
    throw new Error("Country name is required for removal.", {
      cause: "invalid_input",
    });
  }

  logger.log(
    `Removing: ${countryName}${cityName ? ` (${cityName})` : ""} for user...`,
  );

  const supabase = getSupabaseClient();

  const ukMode = options?.ukMode ?? "split";
  const target: CountryMatchTarget = {
    name: countryName,
    city: cityName ?? null,
    iso_a3: options?.iso_a3,
    iso_a2: options?.iso_a2,
  };

  const data = await loadMatchingCountryRecords(
    target,
    ukMode,
    "Load countries for removal",
  ).catch((error: Error) => {
    logger.error(`Remove failed for user: ${error.message}`);
    throw error;
  });

  if (!data || data.length === 0) {
    throw new Error("No country record found to delete.", {
      cause: "not_found",
    });
  }

  if (data.some((entry) => !entry.is_manual)) {
    logger.warn(
      `Attempted to remove ${countryName}${
        cityName ? ` (${cityName})` : ""
      } for user, but it is related to a trip. Remove the trip first.`,
    );
    throw new Error(
      `Cannot remove a country that is related to a trip. Remove the trip first.`,
      { cause: normalizeCountryErrorCause("has_trip") },
    );
  }

  const ids = data.map((entry) => entry.id);

  const { data: deleted, error: deleteError } = await withTimeout(
    supabase.from("countries").delete().in("id", ids).select(),
    SUPABASE_TIMEOUT_MS,
    "Remove country",
  );

  if (deleteError) {
    logger.error(`Delete failed for user: ${deleteError.message}`);
    throw deleteError;
  }

  if (!deleted || deleted.length === 0) {
    throw new Error("No country record found to delete.", {
      cause: "not_found",
    });
  }

  logger.log(
    `Removed: ${countryName}${cityName ? ` (${cityName})` : ""} for user`,
  );

  return deleted;
}

/**
 * Atomically renames all UK constituent city/country records for the user
 * to match the new UK mode ('unified' → 'United Kingdom', 'split' → constituent names).
 * Only rows with iso_a3 IN ('ENG','SCT','WLS','NIR') and iso_a2 = 'GB' are touched.
 */
export async function switchUkMode(
  userId: string,
  newMode: UkMode,
): Promise<number> {
  logger.log(`Switching UK mode to '${newMode}' for user ${userId}`);

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.rpc("switch_uk_mode", {
      p_user_id: userId,
      p_new_mode: newMode,
    }),
    SUPABASE_TIMEOUT_MS,
    "Switch UK mode",
  );

  if (error) {
    logger.error(`switch_uk_mode RPC failed:`, error.message);
    throw error;
  }

  const rowsAffected = (data as number) ?? 0;
  logger.log(`switch_uk_mode updated ${rowsAffected} row(s)`);
  return rowsAffected;
}

/**
 * Toggles a country or city in the user's visited list. If the country/city exists, it will be removed; if it doesn't exist, it will be added.
 * @param params Country toggle parameters
 */
export async function toggleCountry(
  params: CountryInsert,
  options?: CountryMatchOptions,
): Promise<ToggleCountryResult> {
  logger.log(
    `Toggling: ${params.name}${
      params.type === "city" ? ` (${params.city})` : ""
    } for user ${params.user_id}`,
  );

  const supabase = getSupabaseClient();

  const ukMode = options?.ukMode ?? "split";
  const target: CountryMatchTarget = {
    name: params.name,
    city: params.type === "city" ? params.city : null,
    iso_a2: params.iso_a2,
    iso_a3: params.iso_a3,
  };

  const data = await loadMatchingCountryRecords(
    target,
    ukMode,
    "Load countries for toggle",
  ).catch((error: Error) => {
    logger.error(`Toggle failed for user ${params.user_id}: ${error.message}`);
    throw error;
  });

  if (data && data.length > 0) {
    if (data.some((entry) => !entry.is_manual)) {
      logger.warn(
        `Attempted to toggle off ${params.name}${
          params.type === "city" ? ` (${params.city})` : ""
        } for user ${params.user_id}, but it is related to a trip.`,
      );
      throw new Error(
        `Cannot toggle off a country that is related to a trip. Remove the trip(s) first.`,
        { cause: normalizeCountryErrorCause("has_trip(s)") },
      );
    }

    logger.log(
      `Found existing entries for toggle: ${data.length} record(s) for ${
        params.name
      }${params.type === "city" ? ` (${params.city})` : ""}`,
    );

    const ids = data.map((entry) => entry.id);

    const { data: deleted, error: deleteError } = await withTimeout(
      supabase.from("countries").delete().in("id", ids).select(),
      SUPABASE_TIMEOUT_MS,
      "Toggle country removal",
    );

    if (deleteError) {
      logger.error(
        `Remove failed for user ${params.user_id}: ${deleteError.message}`,
      );
      throw deleteError;
    }

    if (!deleted || deleted.length === 0) {
      throw new Error("No country record found to delete.", {
        cause: "not_found",
      });
    }

    logger.log(
      `Removed: ${params.name}${
        params.type === "city" ? ` (${params.city})` : ""
      } for user ${params.user_id}`,
    );

    return { operation: "removed", result: deleted };
  } else {
    return { operation: "added", result: await addCountry(params) };
  }
}
