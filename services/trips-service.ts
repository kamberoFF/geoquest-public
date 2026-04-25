// ============================================================================
// Trips Service - Database operations for user trips
// ============================================================================

import { FullTrip, FullTripInsert, FullTripUpdate } from "@/database.types";
import { getSupabaseClient } from "@/lib/supabase";
import { toDateOnly } from "@/utils/dates";
import { SUPABASE_TIMEOUT_MS, withTimeout } from "@/utils/errors";
import { createLogger } from "@/utils/logger";
import { addCountry, editCountry } from "./countries-service";

const logger = createLogger("Trips");

// ============================================================================
// SERVICE FUNCTIONS
// ============================================================================

type TripIdRow = { id: string };

/**
 * Fetch all trip ids
 */
export async function fetchTripIds(): Promise<TripIdRow[]> {
  logger.log("Fetching trip ids for user...");

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.from("trips").select("id"),
    SUPABASE_TIMEOUT_MS,
    "Fetch trip ids",
  );

  if (error) {
    logger.error("Fetch failed for user:", error.message);
    throw error;
  }

  if (!data || data.length === 0) {
    logger.warn("No trips found for user. Returning empty array.");

    return [];
  }

  logger.log(`Fetched ${data.length} trips for user`);

  return data;
}

/**
 * Fetch trips for a user
 */
export async function fetchTrips(): Promise<FullTrip[]> {
  logger.log("Fetching trips for user...");

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("trips")
      .select(`*, country:country_id(*)`)
      .order("start_date", { ascending: false })
      .order("created_at", { ascending: false }),
    SUPABASE_TIMEOUT_MS,
    "Fetch trips",
  );

  if (error) {
    logger.error("Fetch failed for user:", error.message);
    throw error;
  }

  if (!data || data.length === 0) {
    logger.warn("No trips found for user. Returning empty array.");

    return [];
  }

  logger.log(`Fetched ${data.length} trips for user`);

  // Normalize date fields — Supabase timestamptz columns return full ISO
  // timestamps (e.g. "2026-02-15T00:00:00+00:00") but the app expects
  // date-only strings ("2026-02-15").
  for (const trip of data) {
    trip.start_date = toDateOnly(trip.start_date);
    trip.end_date = toDateOnly(trip.end_date);
  }

  return data;
}

/**
 * Fetch a single trip by ID for a user
 * @param tripId Trip ID
 */
export async function fetchTripById(tripId: string): Promise<FullTrip> {
  logger.log(`Fetching trip ${tripId}...`);

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("trips")
      .select(`*, country:country_id(*)`)
      .eq("id", tripId)
      .single(),
    SUPABASE_TIMEOUT_MS,
    `Fetch trip ${tripId}`,
  );

  if (error) {
    logger.error(`Fetch trip by ID failed for trip ${tripId}:`, error.message);
    throw error;
  }

  if (!data) {
    logger.warn(`No trip found with ID ${tripId}. Returning null.`);
    throw new Error("Trip not found.", {
      cause: "not_found",
    });
  }

  logger.log(`Fetched trip ${tripId}`);

  // Normalize date fields (see fetchTrips)
  data.start_date = toDateOnly(data.start_date);
  data.end_date = toDateOnly(data.end_date);

  return data;
}

/**
 * Retrieves the note to a given trip by ID
 * @param tripId Trip ID
 */
export async function fetchTripNoteById(
  tripId: string,
): Promise<string | null> {
  logger.log(`Fetching note for trip ${tripId}...`);

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.from("trips").select("note").eq("id", tripId).single(),
    SUPABASE_TIMEOUT_MS,
    `Fetch trip note ${tripId}`,
  );

  if (error) {
    logger.error(
      `Fetch trip note by ID failed for trip ${tripId}:`,
      error.message,
    );
    throw error;
  }

  if (!data) {
    logger.warn(`No trip note found with ID ${tripId}. Returning null.`);
    throw new Error("Trip note not found.", {
      cause: "not_found",
    });
  }

  return data.note;
}

/**
 * Add a trip for a user
 * @param params Trip creation parameters
 */
export async function createTrip(params: FullTripInsert): Promise<FullTrip> {
  logger.log(
    `Creating trip for user ${params.user_id}: ${params.country.iso_a2} - ${
      params.country.name
    }, ${params.start_date} to ${params.end_date}${
      params.country.type ? `, city: ${params.country.city}` : ""
    }...`,
  );
  const supabase = getSupabaseClient();

  const country = await addCountry(params.country);

  // Best-effort cleanup: if the trip insert fails after the country was
  // created, delete the orphaned country row so it doesn't litter the table.
  const cleanupCountry = () => {
    supabase
      .from("countries")
      .delete()
      .eq("id", country.id)
      .then(
        () => logger.log(`Cleaned up orphaned country ${country.id}`),
        (err: unknown) =>
          logger.error(
            `Failed to clean up orphaned country ${country.id}:`,
            err,
          ),
      );
  };

  const insertResult = await withTimeout(
    supabase
      .from("trips")
      .insert({
        user_id: params.user_id,
        country_id: country.id,
        start_date: params.start_date,
        end_date: params.end_date,
        transport: params.transport,
        note: params.note,
        created_at: params.created_at,
      })
      .select(`*, country:country_id(*)`)
      .single(),
    SUPABASE_TIMEOUT_MS,
    "Create trip",
  ).catch((insertError: unknown) => {
    cleanupCountry();
    throw insertError;
  });

  const { data, error } = insertResult;

  if (error) {
    logger.error(`Create failed for user ${params.user_id}:`, error.message);
    cleanupCountry();
    throw error;
  }

  if (!data) {
    logger.error(`Create failed for user ${params.user_id}: No data returned.`);
    cleanupCountry();
    throw new Error("Trip creation failed: No data returned.", {
      cause: "no_data",
    });
  }

  logger.log(`Created trip: ${data.id} for user ${params.user_id}`);

  // Normalize date fields on the returned row
  data.start_date = toDateOnly(data.start_date);
  data.end_date = toDateOnly(data.end_date);

  return data;
}

/**
 * Updates a trip for a user
 * @param params Trip update parameters
 */
export async function updateTrip(params: FullTripUpdate): Promise<FullTrip> {
  if (!params.id) {
    logger.error("Update failed: Trip ID is required.");
    throw new Error("Trip ID is required for update.", {
      cause: "missing_id",
    });
  }

  logger.log(`Updating trip ${params.id} for user ${params.user_id}...`);

  const supabase = getSupabaseClient();

  const country = await editCountry(params.country);

  const { data, error } = await withTimeout(
    supabase
      .from("trips")
      .update({
        country_id: country.id,
        user_id: params.user_id,
        start_date: params.start_date,
        end_date: params.end_date,
        transport: params.transport,
        note: params.note,
        created_at: params.created_at,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select(`*, country:country_id(*)`)
      .single(),
    SUPABASE_TIMEOUT_MS,
    `Update trip ${params.id}`,
  );

  if (error) {
    logger.error(
      `Update failed for trip ${params.id} and user ${params.user_id}:`,
      error.message,
    );
    throw error;
  }

  if (!data) {
    logger.error(
      `Update failed for trip ${params.id} and user ${params.user_id}: No data returned.`,
    );

    throw new Error("Trip update failed: No data returned.", {
      cause: "no_data",
    });
  }

  // Normalize date fields on the returned row
  data.start_date = toDateOnly(data.start_date);
  data.end_date = toDateOnly(data.end_date);

  return data;
}

/**
 * Removes a trip for a user
 * @param id ID of the trip to remove
 */
export async function deleteTrip(id: string): Promise<TripIdRow> {
  logger.log(`Deleting trip ${id}...`);
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.from("trips").delete().eq("id", id).select("id").single(),
    SUPABASE_TIMEOUT_MS,
    `Delete trip ${id}`,
  );

  if (error) {
    logger.error(`Delete trip failed for trip ${id}:`, error.message);
    throw error;
  }

  if (!data) {
    logger.warn(`No trip record found to delete for trip ${id}.`);
    throw new Error("No trip record found to delete.", {
      cause: "not_found",
    });
  }

  logger.log(`Deleted trip: ${id}`);
  return data;
}
