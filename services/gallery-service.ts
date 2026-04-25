// ============================================================================
// Gallery Service — Supabase Storage + trip_images table operations
// ============================================================================

import { TripImage } from "@/database.types";
import { cities, countries, disputedCities } from "@/db/schema";
import type { Locale } from "@/lib/locale-preference";
import { getSupabaseClient } from "@/lib/supabase";
import {
    SIGNED_URL_EXPIRY_SECONDS,
    TRIP_IMAGES_BUCKET,
    type GallerySection,
    type TripImageWithUrl,
} from "@/types/Gallery";
import { toDateOnly } from "@/utils/dates";
import {
    SUPABASE_TIMEOUT_MS,
    UPLOAD_TIMEOUT_MS,
    withTimeout,
} from "@/utils/errors";
import { createLogger } from "@/utils/logger";
import { v4 as uuidv4 } from "@/utils/uuid";
import { inArray, sql } from "drizzle-orm";
import type { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

const logger = createLogger("Gallery");

// ============================================================================
// STORAGE HELPERS
// ============================================================================

/**
 * Uploads an image to Supabase Storage from base64 data.
 * We use base64 because Android's content:// URIs can't be reliably
 * read via fetch().blob() in React Native.
 * @returns The storage path (e.g. "userId/tripId/uuid.jpg").
 */
export async function uploadImage(
  userId: string,
  tripId: string,
  base64Data: string,
  fileExtension: string,
): Promise<string> {
  logger.log(`Uploading image for trip ${tripId}...`);

  const supabase = getSupabaseClient();
  const ext = fileExtension.toLowerCase().replace(".", "") || "jpg";
  const storagePath = `${userId}/${tripId}/${uuidv4()}.${ext}`;

  const mimeType =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  // Decode base64 → Uint8Array for Supabase upload
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const { error } = await withTimeout(
    supabase.storage.from(TRIP_IMAGES_BUCKET).upload(storagePath, bytes, {
      contentType: mimeType,
      upsert: false,
    }),
    UPLOAD_TIMEOUT_MS,
    `Upload gallery image for trip ${tripId}`,
  );

  if (error) {
    logger.error("Upload failed:", error.message);
    throw error;
  }

  logger.log(`Uploaded: ${storagePath}`);
  return storagePath;
}

/**
 * Deletes an image from Supabase Storage.
 */
export async function deleteStorageImage(storagePath: string): Promise<void> {
  logger.log(`Deleting storage file: ${storagePath}`);

  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.storage.from(TRIP_IMAGES_BUCKET).remove([storagePath]),
    SUPABASE_TIMEOUT_MS,
    `Delete gallery image ${storagePath}`,
  );

  if (error) {
    logger.error("Storage delete failed:", error.message);
    throw error;
  }
}

/**
 * Creates signed URLs for an array of storage paths.
 * @returns Map of storagePath → signedUrl.
 */
export async function getSignedUrls(
  storagePaths: string[],
): Promise<Map<string, string>> {
  if (storagePaths.length === 0) return new Map();

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.storage
      .from(TRIP_IMAGES_BUCKET)
      .createSignedUrls(storagePaths, SIGNED_URL_EXPIRY_SECONDS),
    SUPABASE_TIMEOUT_MS,
    "Create gallery signed URLs",
  );

  if (error) {
    logger.error("Signed URL creation failed:", error.message);
    throw error;
  }

  const urlMap = new Map<string, string>();
  for (const item of data ?? []) {
    if (item.signedUrl && item.path) {
      urlMap.set(item.path, item.signedUrl);
    }
  }

  return urlMap;
}

// ============================================================================
// DATABASE OPERATIONS
// ============================================================================

/**
 * Fetches all images for a specific trip, ordered by position.
 */
export async function fetchTripImages(
  tripId: string,
): Promise<TripImageWithUrl[]> {
  logger.log(`Fetching images for trip ${tripId}...`);

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("trip_images")
      .select("*")
      .eq("trip_id", tripId)
      .order("position", { ascending: true }),
    SUPABASE_TIMEOUT_MS,
    `Fetch trip images ${tripId}`,
  );

  if (error) {
    logger.error("Fetch trip images failed:", error.message);
    throw error;
  }

  const images: TripImage[] = data ?? [];

  if (images.length === 0) return [];

  // Resolve signed URLs
  const urlMap = await getSignedUrls(images.map((img) => img.url));

  return images.map((img) => ({
    ...img,
    displayUrl: urlMap.get(img.url) ?? "",
  }));
}

/**
 * Fetches all trip images for the user, grouped by trip with trip details.
 * Only returns trips that have at least one image.
 *
 * Accepts `locale` and a Drizzle `db` instance to perform batched SQLite
 * lookups for locale-aware country and city display names.  Both lookups
 * are batched (one query per table) to avoid N+1 performance issues.
 */
export async function fetchGallerySections(
  locale: Locale,
  db: ExpoSQLiteDatabase,
): Promise<GallerySection[]> {
  logger.log("Fetching all gallery sections...");

  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("trip_images")
      .select(
        `
      *,
      trip:trip_id (
        id,
        start_date,
        end_date,
        transport,
        country:country_id (
          iso_a2,
          iso_a3,
          name,
          city,
          city_id
        )
      )
    `,
      )
      .order("position", { ascending: true }),
    SUPABASE_TIMEOUT_MS,
    "Fetch gallery sections",
  );

  if (error) {
    logger.error("Fetch gallery sections failed:", error.message);
    throw error;
  }

  if (!data || data.length === 0) {
    logger.log("No gallery images found.");
    return [];
  }

  // Collect all storage paths for batch signed URL generation
  const allPaths = data.map((row: { url: string }) => row.url);
  const urlMap = await getSignedUrls(allPaths);

  // ── Batch SQLite lookups (no N+1) ─────────────────────────────────────────
  // Collect distinct iso_a3 and city_id values in a single scan of the data.
  const seenIso3s = new Set<string>();
  const seenCityIds = new Set<string>();

  for (const row of data) {
    const c = (
      row.trip as {
        country?: { iso_a3?: string; city_id?: string | null };
      } | null
    )?.country;
    if (c?.iso_a3) seenIso3s.add(c.iso_a3);
    if (c?.city_id) seenCityIds.add(c.city_id);
  }

  // Country name map: iso_a3 → locale-aware name (COALESCE(name_bg, name_en) for bg)
  const countryNameMap = new Map<string, string>();
  if (seenIso3s.size > 0) {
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
        .where(inArray(countries.iso_a3, [...seenIso3s]))
        .all();
      rows.forEach((r) => {
        if (r.iso_a3 && r.name) countryNameMap.set(r.iso_a3, r.name);
      });
    } catch {
      /* ignore — display falls back to remote Supabase name string */
    }
  }

  // City name map: city_id → locale-aware name; checks cities then disputed_cities.
  const cityNameMap = new Map<string, string>();
  if (seenCityIds.size > 0) {
    const cityIds = [...seenCityIds];
    const cityField = locale === "bg" ? cities.name_bg : cities.name_en;
    const disputedField =
      locale === "bg" ? disputedCities.name_bg : disputedCities.name_en;

    try {
      const cityRows = db
        .select({
          id: cities.id,
          name: sql<string | null>`COALESCE(${cityField}, ${cities.name_en})`,
        })
        .from(cities)
        .where(inArray(cities.id, cityIds))
        .all();
      cityRows.forEach((r) => {
        if (r.id && r.name) cityNameMap.set(r.id, r.name);
      });
    } catch {
      /* ignore */
    }

    try {
      const disputedRows = db
        .select({
          id: disputedCities.id,
          name: sql<
            string | null
          >`COALESCE(${disputedField}, ${disputedCities.name_en})`,
        })
        .from(disputedCities)
        .where(inArray(disputedCities.id, cityIds))
        .all();
      disputedRows.forEach((r) => {
        if (r.id && r.name && !cityNameMap.has(r.id))
          cityNameMap.set(r.id, r.name);
      });
    } catch {
      /* ignore */
    }
  }
  // ── End batch SQLite lookups ───────────────────────────────────────────────

  // Group by trip
  const tripMap = new Map<string, GallerySection>();

  for (const row of data) {
    const trip = row.trip as {
      id: string;
      start_date: string;
      end_date: string;
      transport: string;
      country: {
        iso_a2: string;
        iso_a3: string;
        name: string;
        city: string | null;
        city_id: string | null;
      };
    };

    if (!trip || !trip.country) continue;

    const tripId = trip.id;

    if (!tripMap.has(tripId)) {
      const { iso_a3, name, city, city_id } = trip.country;
      // Prefer SQLite locale-resolved name; fall back to Supabase stored string.
      const countryName =
        (iso_a3 ? countryNameMap.get(iso_a3) : undefined) ?? name;
      const cityName = city_id ? cityNameMap.get(city_id) ?? city : city;

      tripMap.set(tripId, {
        tripId,
        countryCode: iso_a3,
        countryName,
        cityName,
        cityId: city_id ?? null,
        startDate: toDateOnly(trip.start_date),
        endDate: toDateOnly(trip.end_date),
        transport: trip.transport,
        images: [],
      });
    }

    tripMap.get(tripId)!.images.push({
      id: row.id,
      trip_id: row.trip_id,
      user_id: row.user_id,
      url: row.url,
      position: row.position,
      created_at: row.created_at,
      displayUrl: urlMap.get(row.url) ?? "",
    });
  }

  // Sort sections by trip start_date descending
  const sections = Array.from(tripMap.values());
  sections.sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
  );

  logger.log(`Fetched ${sections.length} sections`);
  return sections;
}

/**
 * Fetches the current maximum image position for a trip.
 * Used to compute safe positions for newly uploaded images, avoiding
 * collisions when the client-side count may be stale (e.g. cancel+retry).
 * Returns -1 if there are no images yet (so first image gets position 0).
 */
export async function fetchMaxImagePosition(tripId: string): Promise<number> {
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("trip_images")
      .select("position")
      .eq("trip_id", tripId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle(),
    SUPABASE_TIMEOUT_MS,
    `Fetch max image position for trip ${tripId}`,
  );

  if (error) {
    logger.error("Fetch max position failed:", error.message);
    throw error;
  }

  return data?.position ?? -1;
}

/**
 * Inserts a trip_images row.
 */
export async function addTripImageRow(
  tripId: string,
  userId: string,
  storagePath: string,
  position: number,
): Promise<TripImage> {
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase
      .from("trip_images")
      .insert({
        trip_id: tripId,
        user_id: userId,
        url: storagePath,
        position,
      })
      .select("*")
      .single(),
    SUPABASE_TIMEOUT_MS,
    `Insert trip image row for trip ${tripId}`,
  );

  if (error) {
    logger.error("Insert trip_image failed:", error.message);
    throw error;
  }

  if (!data) {
    throw new Error("Trip image insert returned no data.", {
      cause: "no_data",
    });
  }

  return data;
}

/**
 * Removes a trip_images row and its storage file.
 */
export async function removeTripImage(
  imageId: string,
  storagePath: string,
): Promise<void> {
  logger.log(`Removing image ${imageId}...`);

  const supabase = getSupabaseClient();

  // Delete DB row
  const { error } = await withTimeout(
    supabase.from("trip_images").delete().eq("id", imageId),
    SUPABASE_TIMEOUT_MS,
    `Delete trip image row ${imageId}`,
  );

  if (error) {
    logger.error("Delete trip_image failed:", error.message);
    throw error;
  }

  // Delete from storage (best-effort; don't fail the whole operation)
  try {
    await deleteStorageImage(storagePath);
  } catch (storageError) {
    logger.error(`Storage cleanup failed for ${storagePath}:`, storageError);
  }

  logger.log(`Removed image ${imageId}`);
}

/**
 * Removes all images for a trip (DB rows + storage files).
 */
export async function removeAllTripImages(tripId: string): Promise<void> {
  logger.log(`Removing all images for trip ${tripId}...`);

  const supabase = getSupabaseClient();

  // Fetch all image rows for the trip to get storage paths
  const { data: images, error: fetchError } = await withTimeout(
    supabase.from("trip_images").select("id, url").eq("trip_id", tripId),
    SUPABASE_TIMEOUT_MS,
    `Load trip images for bulk delete ${tripId}`,
  );

  if (fetchError) {
    logger.error("Fetch for bulk delete failed:", fetchError.message);
    throw fetchError;
  }

  if (!images || images.length === 0) {
    logger.log(`No images to delete for trip ${tripId}`);
    return;
  }

  // Delete all DB rows
  const { error: deleteError } = await withTimeout(
    supabase.from("trip_images").delete().eq("trip_id", tripId),
    SUPABASE_TIMEOUT_MS,
    `Delete trip images for trip ${tripId}`,
  );

  if (deleteError) {
    logger.error("Bulk delete failed:", deleteError.message);
    throw deleteError;
  }

  // Delete from storage (best-effort)
  const paths = images.map((img) => img.url);
  try {
    await withTimeout(
      supabase.storage.from(TRIP_IMAGES_BUCKET).remove(paths),
      SUPABASE_TIMEOUT_MS,
      `Delete gallery storage files for trip ${tripId}`,
    );
  } catch (storageError) {
    logger.error(
      `Bulk storage cleanup failed for trip ${tripId}:`,
      storageError,
    );
  }

  logger.log(`Removed ${images.length} images for trip ${tripId}`);
}
