import { FullTrip } from "@/database.types";
import { useLocale } from "@/hooks/use-locale";
import { uniquePlacesQueryOptions } from "@/queries/useCountries";
import {
    galleryQueryOptions,
    tripImagesQueryOptions,
} from "@/queries/useGallery";
import {
    tripIdsQueryOptions,
    tripNoteQueryOptions,
    tripsQueryOptions,
} from "@/queries/useTrips";
import * as GalleryService from "@/services/gallery-service";
import * as TripService from "@/services/trips-service";
import { ContextAddTrip, ContextUpdateTrip } from "@/types/Trips";
import { createLogger } from "@/utils/logger";
import { v4 as uuidv4 } from "@/utils/uuid";
import { normalizeTripMutationInput } from "@/utils/validation";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const logger = createLogger("TripMutations");

type TripsData = FullTrip[];

type AddTripContext = {
  previousTrips?: TripsData;
  previousTripIds?: { id: string }[];
  tempId: string;
};

type UpdateTripContext = {
  previousTrips?: TripsData;
  previousTripIds?: { id: string }[];
};

type RemoveTripContext = {
  previousTrips?: TripsData;
  previousTripIds?: { id: string }[];
};

function addTripToInfiniteData(
  old: TripsData | undefined,
  optimisticTrip: FullTrip,
): TripsData {
  if (!old) {
    return [optimisticTrip];
  }

  return [optimisticTrip, ...old];
}

function replaceTripInInfiniteData(
  old: TripsData | undefined,
  targetId: string,
  replacement: FullTrip,
): TripsData | undefined {
  if (!old) {
    return old;
  }

  return old.map((trip) => (trip.id === targetId ? replacement : trip));
}

function removeTripFromInfiniteData(
  old: TripsData | undefined,
  tripId: string,
): TripsData | undefined {
  if (!old) {
    return old;
  }

  return old.filter((trip) => trip.id !== tripId);
}

type StrictUpdateTrip = ContextUpdateTrip & {
  id: string;
  country: NonNullable<ContextUpdateTrip["country"]> & { id: string };
};

function prepareAddTripMutation(trip: ContextAddTrip): ContextAddTrip {
  return normalizeTripMutationInput(trip);
}

function prepareUpdateTripMutation(trip: ContextUpdateTrip): StrictUpdateTrip {
  const normalizedTrip = normalizeTripMutationInput(trip);

  if (!normalizedTrip.id || !normalizedTrip.country?.id) {
    throw new Error("Trip and country IDs are required for update.", {
      cause: "missing_id",
    });
  }

  return normalizedTrip as StrictUpdateTrip;
}

function mergeTripInInfiniteData(
  old: TripsData | undefined,
  updates: StrictUpdateTrip,
): TripsData | undefined {
  if (!old) {
    return old;
  }

  return old.map((trip) => {
    if (trip.id !== updates.id) {
      return trip;
    }

    return {
      ...trip,
      ...updates,
      country: {
        ...trip.country,
        ...updates.country,
        city: updates.country.city ?? null,
        lat: updates.country.lat ?? null,
        lng: updates.country.lng ?? null,
        updated_at: new Date().toISOString(),
      },
      updated_at: new Date().toISOString(),
    };
  });
}

function upsertTripIdsFromTrips(trips: FullTrip[]): { id: string }[] {
  return [...new Set(trips.map((trip) => trip.id))].map((id) => ({ id }));
}

function createOptimisticTrip(
  params: ContextAddTrip,
  tempId: string,
): FullTrip {
  const optimisticUserId = params.user_id ?? tempId;
  const optimisticCountryUserId = params.country.user_id ?? optimisticUserId;

  return {
    id: tempId,
    country_id: params.country.id ?? tempId,
    user_id: optimisticUserId,
    transport: params.transport,
    start_date: params.start_date,
    end_date: params.end_date,
    note: params.note ?? null,
    created_at: params.created_at ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
    country: {
      type: params.country.type,
      id: params.country.id ?? tempId,
      user_id: optimisticCountryUserId,
      iso_a2: params.country.iso_a2,
      iso_a3: params.country.iso_a3,
      name: params.country.name,
      continent: params.country.continent,
      city: params.country.city ?? null,
      city_id: params.country.city_id ?? null,
      lat: params.country.lat ?? null,
      lng: params.country.lng ?? null,
      is_manual: params.country.is_manual,
      created_at: params.country.created_at ?? new Date().toISOString(),
      updated_at: new Date().toISOString(),
      disputed_territory_id: params.country.disputed_territory_id ?? null,
    },
  };
}

export const useAddTrip = () => {
  return useMutation({
    mutationFn: (trip: ContextAddTrip) =>
      TripService.createTrip(prepareAddTripMutation(trip)),
    retry: 0,
    onMutate: async (trip, context): Promise<AddTripContext> => {
      const normalizedTrip = prepareAddTripMutation(trip);
      const tempId = uuidv4();

      await context.client.cancelQueries({
        queryKey: tripsQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: tripIdsQueryOptions.queryKey,
      });

      const previousTrips = context.client.getQueryData<TripsData>(
        tripsQueryOptions.queryKey,
      );
      const previousTripIds = context.client.getQueryData<{ id: string }[]>(
        tripIdsQueryOptions.queryKey,
      );

      const optimisticTrip = createOptimisticTrip(normalizedTrip, tempId);

      context.client.setQueryData<TripsData>(
        tripsQueryOptions.queryKey,
        (old) => addTripToInfiniteData(old, optimisticTrip),
      );

      const optimisticTrips =
        context.client.getQueryData<TripsData>(tripsQueryOptions.queryKey) ??
        [];
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        upsertTripIdsFromTrips(optimisticTrips),
      );

      return { previousTrips, previousTripIds, tempId };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        tripsQueryOptions.queryKey,
        onMutateResult.previousTrips,
      );
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        onMutateResult.previousTripIds,
      );
    },
    onSuccess: (createdTrip, _variables, onMutateResult, context) => {
      context.client.setQueryData<TripsData>(
        tripsQueryOptions.queryKey,
        (old) =>
          replaceTripInInfiniteData(
            old,
            onMutateResult?.tempId ?? createdTrip.id,
            createdTrip,
          ),
      );

      context.client.setQueryData(["trip", createdTrip.id], createdTrip);
      context.client.setQueryData(
        tripNoteQueryOptions(createdTrip.id).queryKey,
        createdTrip.note,
      );

      const trips =
        context.client.getQueryData<TripsData>(tripsQueryOptions.queryKey) ??
        [];
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        upsertTripIdsFromTrips(trips),
      );
    },
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await Promise.all([
        context.client.invalidateQueries({
          queryKey: tripsQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: tripIdsQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: uniquePlacesQueryOptions.queryKey,
        }),
      ]);
    },
  });
};

export const useUpdateTrip = () => {
  return useMutation({
    mutationFn: (trip: ContextUpdateTrip) =>
      TripService.updateTrip(prepareUpdateTripMutation(trip)),
    retry: 0,
    onMutate: async (trip, context): Promise<UpdateTripContext> => {
      const strictTrip = prepareUpdateTripMutation(trip);

      await context.client.cancelQueries({
        queryKey: tripsQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: tripIdsQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: ["trip", strictTrip.id],
      });
      await context.client.cancelQueries({
        queryKey: tripNoteQueryOptions(strictTrip.id).queryKey,
      });

      const previousTrips = context.client.getQueryData<TripsData>(
        tripsQueryOptions.queryKey,
      );
      const previousTripIds = context.client.getQueryData<{ id: string }[]>(
        tripIdsQueryOptions.queryKey,
      );

      context.client.setQueryData<TripsData>(
        tripsQueryOptions.queryKey,
        (old) => mergeTripInInfiniteData(old, strictTrip),
      );

      const optimisticTrips =
        context.client.getQueryData<TripsData>(tripsQueryOptions.queryKey) ??
        [];
      const optimisticTrip = optimisticTrips.find(
        (entry) => entry.id === strictTrip.id,
      );
      if (optimisticTrip) {
        context.client.setQueryData(["trip", strictTrip.id], optimisticTrip);
        context.client.setQueryData(
          tripNoteQueryOptions(strictTrip.id).queryKey,
          optimisticTrip.note,
        );
      }

      return { previousTrips, previousTripIds };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        tripsQueryOptions.queryKey,
        onMutateResult.previousTrips,
      );
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        onMutateResult.previousTripIds,
      );
    },
    onSuccess: (updatedTrip, _variables, _onMutateResult, context) => {
      context.client.setQueryData<TripsData>(
        tripsQueryOptions.queryKey,
        (old) => replaceTripInInfiniteData(old, updatedTrip.id, updatedTrip),
      );
      context.client.setQueryData(["trip", updatedTrip.id], updatedTrip);
      context.client.setQueryData(
        tripNoteQueryOptions(updatedTrip.id).queryKey,
        updatedTrip.note,
      );

      const trips =
        context.client.getQueryData<TripsData>(tripsQueryOptions.queryKey) ??
        [];
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        upsertTripIdsFromTrips(trips),
      );
    },
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await Promise.all([
        context.client.invalidateQueries({
          queryKey: tripsQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: tripIdsQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: uniquePlacesQueryOptions.queryKey,
        }),
      ]);
    },
  });
};

export const useRemoveTrip = () => {
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (tripId: string) => {
      try {
        await GalleryService.removeAllTripImages(tripId);
      } catch (err) {
        logger.warn(
          "Best-effort storage cleanup failed for trip:",
          tripId,
          err,
        );
      }
      return TripService.deleteTrip(tripId);
    },
    retry: 0,
    onMutate: async (tripId, context): Promise<RemoveTripContext> => {
      await context.client.cancelQueries({
        queryKey: tripsQueryOptions.queryKey,
      });
      await context.client.cancelQueries({
        queryKey: tripIdsQueryOptions.queryKey,
      });
      await context.client.cancelQueries({ queryKey: ["trip", tripId] });
      await context.client.cancelQueries({
        queryKey: tripNoteQueryOptions(tripId).queryKey,
      });

      const previousTrips = context.client.getQueryData<TripsData>(
        tripsQueryOptions.queryKey,
      );
      const previousTripIds = context.client.getQueryData<{ id: string }[]>(
        tripIdsQueryOptions.queryKey,
      );

      // Optimistic: remove the trip immediately.
      context.client.setQueryData<TripsData>(
        tripsQueryOptions.queryKey,
        (old) => removeTripFromInfiniteData(old, tripId),
      );

      const optimisticTrips =
        context.client.getQueryData<TripsData>(tripsQueryOptions.queryKey) ??
        [];
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        upsertTripIdsFromTrips(optimisticTrips),
      );

      return { previousTrips, previousTripIds };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        tripsQueryOptions.queryKey,
        onMutateResult.previousTrips,
      );
      context.client.setQueryData(
        tripIdsQueryOptions.queryKey,
        onMutateResult.previousTripIds,
      );
    },
    onSuccess: (deletedTrip, _variables, _onMutateResult, context) => {
      // Cache updates were applied optimistically in onMutate.
      // Clean up the per-trip queries that are no longer needed.
      context.client.removeQueries({
        queryKey: ["trip", deletedTrip.id],
        exact: true,
      });
      context.client.removeQueries({
        queryKey: tripNoteQueryOptions(deletedTrip.id).queryKey,
        exact: true,
      });
    },
    onSettled: async (_data, _error, tripId, _onMutateResult, context) => {
      await Promise.all([
        context.client.invalidateQueries({
          queryKey: tripsQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: tripIdsQueryOptions.queryKey,
        }),
        // Invalidate gallery so deleted trip's images don't show as stale
        context.client.invalidateQueries({
          queryKey: [...galleryQueryOptions.queryKey, locale],
        }),
        // Remove the trip-specific images query to free memory
        context.client.removeQueries({
          queryKey: tripImagesQueryOptions(tripId).queryKey,
        }),
      ]);
    },
  });
};

export const useRefreshTrips = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: tripsQueryOptions.queryKey }),
      queryClient.invalidateQueries({ queryKey: tripIdsQueryOptions.queryKey }),
    ]);
  };
};
