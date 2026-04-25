import { useAuth } from "@/context/AuthContext";
import * as TripService from "@/services/trips-service";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

export const tripsQueryOptions = queryOptions({
  queryKey: ["trips"],
  queryFn: () => TripService.fetchTrips(),
});

export const tripIdsQueryOptions = queryOptions({
  queryKey: ["trip-ids"],
  queryFn: () => TripService.fetchTripIds(),
});

export const tripByIdQueryOptions = (tripId: string) =>
  queryOptions({
    queryKey: ["trip", tripId],
    queryFn: () => TripService.fetchTripById(tripId),
    enabled: !!tripId,
  });

export const tripNoteQueryOptions = (tripId: string) =>
  queryOptions({
    queryKey: ["trip-note", tripId],
    queryFn: () => TripService.fetchTripNoteById(tripId),
    enabled: !!tripId,
  });

export const useTripsQuery = () => {
  const { user, isLoading } = useAuth();

  return useQuery({
    ...tripsQueryOptions,
    enabled: !isLoading && !!user,
  });
};

export const useTrips = () => {
  const query = useTripsQuery();

  const trips = useMemo(() => query.data ?? [], [query.data]);

  return {
    ...query,
    trips,
    tripIds: [...new Set(trips.map((trip) => trip.id))],
    isLoading: query.isLoading,
  };
};

export const useTripIds = () => {
  const { user, isLoading } = useAuth();

  return useQuery({
    ...tripIdsQueryOptions,
    enabled: !isLoading && !!user,
  });
};

export const useTripById = (tripId: string) => {
  const { user, isLoading } = useAuth();

  return useQuery({
    ...tripByIdQueryOptions(tripId),
    enabled: !isLoading && !!user && !!tripId,
  });
};

export const useTripNote = (tripId: string, enabled = true) => {
  const { user, isLoading } = useAuth();

  return useQuery({
    ...tripNoteQueryOptions(tripId),
    enabled: enabled && !isLoading && !!user && !!tripId,
  });
};

export const useGetTripNote = () => {
  const queryClient = useQueryClient();

  return useCallback(
    async (tripId: string) =>
      queryClient.fetchQuery({
        ...tripNoteQueryOptions(tripId),
        staleTime: 60_000,
      }),
    [queryClient],
  );
};
