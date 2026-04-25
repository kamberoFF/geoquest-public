// ============================================================================
// Gallery Mutations — optimistic add/remove image operations
// ============================================================================

import { MAX_IMAGES_PER_TRIP } from "@/constants/gallery";
import { useLocale } from "@/hooks/use-locale";
import {
    galleryQueryOptions,
    tripImagesQueryOptions,
} from "@/queries/useGallery";
import * as GalleryService from "@/services/gallery-service";
import { GallerySection, TripImageWithUrl } from "@/types/Gallery";
import { createLogger } from "@/utils/logger";
import { v4 as uuidv4 } from "@/utils/uuid";
import { useMutation } from "@tanstack/react-query";

const logger = createLogger("GalleryMutations");

/**
 * Best-effort cleanup of images that were already uploaded+inserted
 * before an abort signal fired. Deletes DB rows then storage files.
 */
async function cleanupPartialUploads(
  committed: { rowId: string; storagePath: string }[],
): Promise<void> {
  for (const { rowId, storagePath } of committed) {
    try {
      await GalleryService.removeTripImage(rowId, storagePath);
    } catch (e) {
      logger.error(`Partial cleanup failed for ${rowId}:`, e);
    }
  }
}

// ============================================================================
// ADD IMAGES
// ============================================================================

type PickedImage = {
  uri: string;
  base64: string;
  fileExtension: string;
};

type AddImagesParams = {
  tripId: string;
  userId: string;
  images: PickedImage[];
  currentCount: number;
  /** Pass an AbortSignal to allow cancellation mid-upload. */
  signal?: AbortSignal;
};

type AddImagesContext = {
  previousGallery?: GallerySection[];
  previousTripImages?: TripImageWithUrl[];
};

export const useAddImages = () => {
  const { locale } = useLocale();
  // Locale-specific key for exact-match cache operations and invalidation.
  const localeKey = [...galleryQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: async ({
      tripId,
      userId,
      images,
      currentCount,
      signal,
    }: AddImagesParams) => {
      if (currentCount + images.length > MAX_IMAGES_PER_TRIP) {
        throw new Error(
          `Cannot upload ${images.length} image(s): would exceed the ${MAX_IMAGES_PER_TRIP}-image limit.`,
        );
      }
      const results: TripImageWithUrl[] = [];
      /** Track what we've committed so we can roll back on abort. */
      const committed: { rowId: string; storagePath: string }[] = [];

      // Fetch the authoritative max position from the DB rather than relying
      // on the client-supplied count, which may be stale after a cancel+retry.
      const maxPosition = await GalleryService.fetchMaxImagePosition(tripId);
      let nextPosition = maxPosition + 1;

      for (let i = 0; i < images.length; i++) {
        // ── Check abort before starting this image ──────────
        if (signal?.aborted) {
          await cleanupPartialUploads(committed);
          const err = new Error("Upload cancelled");
          err.name = "AbortError";
          throw err;
        }

        const { uri, base64, fileExtension } = images[i];
        const position = nextPosition + i;

        // Upload to storage
        const storagePath = await GalleryService.uploadImage(
          userId,
          tripId,
          base64,
          fileExtension,
        );

        // ── Check abort between storage upload and DB insert ──
        if (signal?.aborted) {
          // Storage file uploaded but no DB row yet — delete it
          try {
            await GalleryService.deleteStorageImage(storagePath);
          } catch {
            /* best-effort */
          }
          await cleanupPartialUploads(committed);
          const err = new Error("Upload cancelled");
          err.name = "AbortError";
          throw err;
        }

        // Insert DB row
        const row = await GalleryService.addTripImageRow(
          tripId,
          userId,
          storagePath,
          position,
        );

        committed.push({ rowId: row.id, storagePath });

        results.push({
          ...row,
          displayUrl: uri, // Temporary — will be resolved on next query
        });
      }

      return results;
    },

    onMutate: async (
      { tripId, images, currentCount, userId },
      context,
    ): Promise<AddImagesContext> => {
      await context.client.cancelQueries({
        queryKey: galleryQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: tripImagesQueryOptions(tripId).queryKey,
      });

      const previousGallery =
        context.client.getQueryData<GallerySection[]>(localeKey);
      const previousTripImages = context.client.getQueryData<
        TripImageWithUrl[]
      >(tripImagesQueryOptions(tripId).queryKey);

      // Optimistic: add placeholder images using local URIs
      const optimisticImages: TripImageWithUrl[] = images.map((img, i) => ({
        id: `temp-${uuidv4()}`,
        trip_id: tripId,
        user_id: userId,
        url: `temp-${img.uri}`,
        position: currentCount + i,
        created_at: new Date().toISOString(),
        displayUrl: img.uri,
      }));

      // Update trip-specific images cache
      context.client.setQueryData<TripImageWithUrl[]>(
        tripImagesQueryOptions(tripId).queryKey,
        (old) => [...(old ?? []), ...optimisticImages],
      );

      return { previousGallery, previousTripImages };
    },

    onError: (_error, { tripId }, onMutateResult, context) => {
      if (!onMutateResult) return;

      if (onMutateResult.previousGallery !== undefined) {
        context.client.setQueryData(localeKey, onMutateResult.previousGallery);
      }
      if (onMutateResult.previousTripImages !== undefined) {
        context.client.setQueryData(
          tripImagesQueryOptions(tripId).queryKey,
          onMutateResult.previousTripImages,
        );
      }
    },

    onSettled: async (_data, _error, { tripId }, _onMutateResult, context) => {
      await Promise.all([
        context.client.invalidateQueries({
          queryKey: galleryQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: tripImagesQueryOptions(tripId).queryKey,
        }),
      ]);
    },
  });
};

// ============================================================================
// REMOVE IMAGE
// ============================================================================
// NOTE: onSettled only invalidates the gallery list, NOT the trip-specific
// images query. The optimistic cache is already authoritative for removes —
// refetching would just return new signed URLs (different strings) causing
// expo-image to re-evaluate every thumbnail and flash the loading indicator.

type RemoveImageParams = {
  imageId: string;
  storagePath: string;
  tripId: string;
};

type RemoveImageContext = {
  previousGallery?: GallerySection[];
  previousTripImages?: TripImageWithUrl[];
};

export const useRemoveImage = () => {
  const { locale } = useLocale();
  // Locale-specific key for exact-match cache operations and invalidation.
  const localeKey = [...galleryQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: ({ imageId, storagePath }: RemoveImageParams) =>
      GalleryService.removeTripImage(imageId, storagePath),
    retry: 0,

    onMutate: async (
      { imageId, tripId },
      context,
    ): Promise<RemoveImageContext> => {
      await context.client.cancelQueries({
        queryKey: galleryQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: tripImagesQueryOptions(tripId).queryKey,
      });

      const previousGallery =
        context.client.getQueryData<GallerySection[]>(localeKey);
      const previousTripImages = context.client.getQueryData<
        TripImageWithUrl[]
      >(tripImagesQueryOptions(tripId).queryKey);

      // Optimistic: remove the image immediately.
      context.client.setQueryData<TripImageWithUrl[]>(
        tripImagesQueryOptions(tripId).queryKey,
        (old) => old?.filter((img) => img.id !== imageId),
      );

      context.client.setQueryData<GallerySection[]>(localeKey, (old) => {
        if (!old) return old;
        return old
          .map((section) => ({
            ...section,
            images: section.images.filter((img) => img.id !== imageId),
          }))
          .filter((section) => section.images.length > 0);
      });

      return { previousGallery, previousTripImages };
    },

    onError: (_error, { tripId }, onMutateResult, context) => {
      if (!onMutateResult) return;

      if (onMutateResult.previousGallery !== undefined) {
        context.client.setQueryData(localeKey, onMutateResult.previousGallery);
      }
      if (onMutateResult.previousTripImages !== undefined) {
        context.client.setQueryData(
          tripImagesQueryOptions(tripId).queryKey,
          onMutateResult.previousTripImages,
        );
      }
    },

    onSettled: async (_data, _error, _params, _onMutateResult, context) => {
      // On error: full refetch across all locales to recover from inconsistency.
      // On success: mark all locale variants stale without triggering an
      // immediate refetch — the active locale's optimistic cache is authoritative
      // and an immediate invalidation would reflash signed URLs.
      // Inactive locales will re-fetch on their next mount/focus.
      if (_error) {
        await context.client.invalidateQueries({
          queryKey: galleryQueryOptions.queryKey,
        });
      } else {
        context.client.invalidateQueries({
          queryKey: galleryQueryOptions.queryKey,
          refetchType: "none",
        });
      }
    },
  });
};

// ============================================================================
// REMOVE ALL TRIP IMAGES
// ============================================================================

type RemoveAllParams = {
  tripId: string;
};

type RemoveAllContext = {
  previousGallery?: GallerySection[];
  previousTripImages?: TripImageWithUrl[];
};

export const useRemoveAllTripImages = () => {
  const { locale } = useLocale();
  // Locale-specific key for precise optimistic get/set operations.
  const localeKey = [...galleryQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: ({ tripId }: RemoveAllParams) =>
      GalleryService.removeAllTripImages(tripId),
    retry: 0,

    onMutate: async ({ tripId }, context): Promise<RemoveAllContext> => {
      await context.client.cancelQueries({
        queryKey: galleryQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: tripImagesQueryOptions(tripId).queryKey,
      });

      const previousGallery =
        context.client.getQueryData<GallerySection[]>(localeKey);
      const previousTripImages = context.client.getQueryData<
        TripImageWithUrl[]
      >(tripImagesQueryOptions(tripId).queryKey);

      // Optimistic: clear all trip images immediately.
      context.client.setQueryData<TripImageWithUrl[]>(
        tripImagesQueryOptions(tripId).queryKey,
        [],
      );

      context.client.setQueryData<GallerySection[]>(localeKey, (old) =>
        old?.filter((s) => s.tripId !== tripId),
      );

      return { previousGallery, previousTripImages };
    },

    onError: (_error, { tripId }, onMutateResult, context) => {
      if (!onMutateResult) return;

      if (onMutateResult.previousGallery !== undefined) {
        context.client.setQueryData(localeKey, onMutateResult.previousGallery);
      }
      if (onMutateResult.previousTripImages !== undefined) {
        context.client.setQueryData(
          tripImagesQueryOptions(tripId).queryKey,
          onMutateResult.previousTripImages,
        );
      }
    },

    onSettled: async (_data, _error, _params, _onMutateResult, context) => {
      // On error: full refetch across all locales to recover from inconsistency.
      // On success: mark all locale variants stale without immediate refetch.
      if (_error) {
        await context.client.invalidateQueries({
          queryKey: galleryQueryOptions.queryKey,
        });
      } else {
        context.client.invalidateQueries({
          queryKey: galleryQueryOptions.queryKey,
          refetchType: "none",
        });
      }
    },
  });
};
