// ============================================================================
// Gallery Queries — React Query hooks for trip images
// ============================================================================

import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/hooks/use-locale";
import * as GalleryService from "@/services/gallery-service";
import { GallerySection, TripImageWithUrl } from "@/types/Gallery";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

// Slightly under the signed URL expiry (1 hour) so TanStack Query refetches
// before the URLs expire and images go broken.
const GALLERY_STALE_TIME_MS = 50 * 60 * 1000; // 50 minutes

// Base query key prefix — used by mutations for prefix-based invalidation and
// cancellation across all locale variants.  The active hook uses
// ["gallery", locale] for locale-keyed cache entries.
export const GALLERY_BASE_KEY = ["gallery"] as const;

// Exported for mutation cache key operations — queryKey reference ONLY.
// Do NOT use as a full QueryOptions object; the real queryFn is constructed
// per-call inside useGallery() with locale and db injected.
export const galleryQueryOptions = {
  queryKey: GALLERY_BASE_KEY,
} as const;

export const tripImagesQueryOptions = (tripId: string) =>
  queryOptions({
    queryKey: ["trip-images", tripId],
    queryFn: () => GalleryService.fetchTripImages(tripId),
    enabled: !!tripId,
    staleTime: GALLERY_STALE_TIME_MS,
  });

/**
 * Fetches all gallery sections (trips with images), with locale-aware names.
 * Query key includes locale so switching language triggers a fresh cache entry.
 */
export const useGallery = () => {
  const { user, isLoading } = useAuth();
  const { locale } = useLocale();
  const expoDb = useSQLiteContext();
  const db = useMemo<ExpoSQLiteDatabase>(() => drizzle(expoDb), [expoDb]);

  const query = useQuery({
    queryKey: [...GALLERY_BASE_KEY, locale] as [string, string],
    queryFn: () => GalleryService.fetchGallerySections(locale, db),
    staleTime: GALLERY_STALE_TIME_MS,
    enabled: !isLoading && !!user,
  });

  const sections = useMemo<GallerySection[]>(
    () => query.data ?? [],
    [query.data],
  );

  return {
    ...query,
    sections,
  };
};

/**
 * Fetches images for a single trip.
 */
export const useTripImages = (tripId: string) => {
  const { user, isLoading } = useAuth();
  const query = useQuery({
    ...tripImagesQueryOptions(tripId),
    enabled: !isLoading && !!user && !!tripId,
  });

  const images = useMemo<TripImageWithUrl[]>(
    () => query.data ?? [],
    [query.data],
  );

  return {
    ...query,
    images,
  };
};
