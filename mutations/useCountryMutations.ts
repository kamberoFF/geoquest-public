import { type UkMode } from "@/constants/regions";
import { useAuth } from "@/context/AuthContext";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { Country, Database } from "@/database.types";
import { useLocale } from "@/hooks/use-locale";
import { uniquePlacesQueryOptions } from "@/queries/useCountries";
import { tripsQueryOptions } from "@/queries/useTrips";
import * as CountryService from "@/services/countries-service";
import { AddCountry, UpdateCountry } from "@/types/Countries";
import {
    areEquivalentHistoricalUkRows,
    getNormalizedCountryKey,
} from "@/utils/uk-normalization";
import { v4 as uuidv4 } from "@/utils/uuid";
import {
    normalizeCountryMutationInput,
    normalizeCountryRemovalInput,
    normalizeCountryUpdateMutationInput,
} from "@/utils/validation";
import { useMutation } from "@tanstack/react-query";

type UniquePlace = Database["public"]["Views"]["v_unique_places"]["Row"];

type AddCountryContext = {
  previousUniquePlaces?: UniquePlace[];
  tempId: string;
};

type RemoveCountryVariables = {
  countryName: string;
  cityName?: string | null;
  iso_a3?: string;
  iso_a2?: string;
};

type RemoveCountryContext = {
  previousUniquePlaces?: UniquePlace[];
};

type ToggleCountryContext = {
  previousUniquePlaces?: UniquePlace[];
  tempId?: string;
};

type EditCountryVariables = UpdateCountry & { id: string };

type PreparedCountryMutation = Omit<
  AddCountry,
  | "type"
  | "iso_a2"
  | "iso_a3"
  | "name"
  | "continent"
  | "city"
  | "lat"
  | "lng"
  | "is_manual"
> & {
  type: string;
  iso_a2: string;
  iso_a3: string;
  name: string;
  continent: string;
  city: string | null;
  lat: number | null;
  lng: number | null;
  is_manual: boolean;
};

type PreparedCountryEditMutation = Omit<
  EditCountryVariables,
  | "id"
  | "type"
  | "iso_a2"
  | "iso_a3"
  | "name"
  | "continent"
  | "city"
  | "lat"
  | "lng"
  | "is_manual"
> & {
  id: string;
  type: string;
  iso_a2: string;
  iso_a3: string;
  name: string;
  continent: string;
  city: string | null;
  lat: number | null;
  lng: number | null;
  is_manual: boolean;
};

type EditCountryContext = {
  previousUniquePlaces?: UniquePlace[];
};

type CountryMatchTarget = {
  name: string;
  city?: string | null;
  iso_a2?: string | null;
  iso_a3?: string | null;
};

const pendingToggleOperations = new Map<
  string,
  Promise<Awaited<ReturnType<typeof CountryService.toggleCountry>>>
>();

function prepareAddCountryMutation(
  country: AddCountry,
): PreparedCountryMutation {
  const normalizedCountry = normalizeCountryMutationInput(country);

  return {
    ...normalizedCountry,
    type: normalizedCountry.type,
    iso_a2: normalizedCountry.iso_a2,
    iso_a3: normalizedCountry.iso_a3,
    name: normalizedCountry.name,
    continent: normalizedCountry.continent,
    city: normalizedCountry.city ?? null,
    lat: normalizedCountry.lat ?? null,
    lng: normalizedCountry.lng ?? null,
    is_manual: normalizedCountry.is_manual ?? false,
  };
}

function prepareEditCountryMutation(
  country: EditCountryVariables,
): PreparedCountryEditMutation {
  const normalizedCountry = normalizeCountryUpdateMutationInput(country);
  const { id, type, iso_a2, iso_a3, name, continent } = normalizedCountry;

  if (!id || !type || !iso_a2 || !iso_a3 || !name || !continent) {
    throw new Error("Country update normalization failed.", {
      cause: "invalid_country_update",
    });
  }

  return {
    ...normalizedCountry,
    id,
    type,
    iso_a2,
    iso_a3,
    name,
    continent,
    city: normalizedCountry.city ?? null,
    lat: normalizedCountry.lat ?? null,
    lng: normalizedCountry.lng ?? null,
    is_manual: normalizedCountry.is_manual ?? false,
  };
}

function prepareCountryRemovalMutation(input: RemoveCountryVariables) {
  return normalizeCountryRemovalInput(input);
}

function getPlaceEntryKey(iso_a3?: string | null, city?: string | null) {
  return `${(iso_a3 ?? "").toUpperCase()}|${(city ?? "").trim().toLowerCase()}`;
}

function getToggleOperationKey(
  country: PreparedCountryMutation,
  ukMode: UkMode,
) {
  const normalizedCountryKey = getNormalizedCountryKey(country, ukMode);

  return country.type === "city"
    ? `${normalizedCountryKey}:${country.city ?? ""}`
    : normalizedCountryKey;
}

function toCountryMatchTarget(
  country: PreparedCountryMutation | PreparedCountryEditMutation,
): CountryMatchTarget {
  return {
    name: country.name,
    city: country.type === "city" ? country.city : null,
    iso_a2: country.iso_a2,
    iso_a3: country.iso_a3,
  };
}

function toRemovalMatchTarget(input: {
  countryName: string;
  cityName?: string | null;
  iso_a3?: string;
  iso_a2?: string;
}): CountryMatchTarget {
  return {
    name: input.countryName,
    city: input.cityName ?? null,
    iso_a3: input.iso_a3 ?? null,
    iso_a2: input.iso_a2 ?? null,
  };
}

function upsertUniquePlacesFromCountries(
  countries: Country[],
  previousUniquePlaces: UniquePlace[] | undefined,
  removedCountry?: CountryMatchTarget,
  ukMode: UkMode = "split",
): UniquePlace[] {
  const uniqueMap = new Map<string, UniquePlace>();

  const nextPlaces = (previousUniquePlaces ?? []).filter((place) =>
    removedCountry ? !matchesCountryEntry(place, removedCountry, ukMode) : true,
  );

  nextPlaces.forEach((place) => {
    const key = getPlaceEntryKey(place.iso_a3, place.city);
    uniqueMap.set(key, place);
  });

  countries.forEach((country) => {
    const key = getPlaceEntryKey(country.iso_a3, country.city);
    uniqueMap.set(key, {
      name: country.name,
      iso_a2: country.iso_a2,
      iso_a3: country.iso_a3,
      continent: country.continent,
      city: country.city,
      city_id: country.city_id ?? null,
      lat: country.lat,
      lng: country.lng,
      created_at: country.created_at ?? new Date().toISOString(),
      disputed_territory_id: country.disputed_territory_id ?? null,
    });
  });

  return Array.from(uniqueMap.values());
}

function createOptimisticCountryEntry(
  country: PreparedCountryMutation | PreparedCountryEditMutation,
  userId: string,
  tempId?: string,
): Country {
  const countryId =
    "id" in country && country.id ? country.id : tempId ?? uuidv4();

  return {
    type: country.type,
    id: countryId,
    user_id: userId,
    iso_a2: country.iso_a2,
    iso_a3: country.iso_a3,
    name: country.name,
    continent: country.continent,
    city: country.city ?? null,
    city_id: country.city_id ?? null,
    lat: country.lat ?? null,
    lng: country.lng ?? null,
    is_manual: country.is_manual,
    created_at: country.created_at ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
    disputed_territory_id: country.disputed_territory_id ?? null,
  };
}

function matchesCountryEntry(
  entry: UniquePlace,
  target: CountryMatchTarget,
  ukMode: UkMode,
): boolean {
  if (target.city) {
    if (entry.city !== target.city) {
      return false;
    }

    if (areEquivalentHistoricalUkRows(entry, target, ukMode)) {
      return true;
    }

    if (target.iso_a3 && entry.iso_a3) {
      return entry.iso_a3 === target.iso_a3;
    }

    return entry.name === target.name;
  }

  if (areEquivalentHistoricalUkRows(entry, target, ukMode)) {
    return true;
  }

  if (target.iso_a3 && entry.iso_a3) {
    return entry.iso_a3 === target.iso_a3;
  }

  return entry.name === target.name;
}

function createOptimisticCountry(
  country: AddCountry,
  userId: string,
  tempId: string,
): Country {
  return createOptimisticCountryEntry(
    prepareAddCountryMutation(country),
    userId,
    tempId,
  );
}

export const useAddCountry = () => {
  const { user } = useAuth();
  const { locale } = useLocale();
  // Locale-specific key for snapshot/optimistic-update operations only.
  // onSettled invalidates with base key so all locale variants are refreshed.
  const localeKey = [...uniquePlacesQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: (country: AddCountry) =>
      CountryService.addCountry(prepareAddCountryMutation(country)),
    retry: 0,
    onMutate: async (country, context): Promise<AddCountryContext> => {
      const normalizedCountry = prepareAddCountryMutation(country);
      const tempId = uuidv4();

      await context.client.cancelQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });

      const previousUniquePlaces =
        context.client.getQueryData<UniquePlace[]>(localeKey);

      const optimisticEntry = createOptimisticCountry(
        normalizedCountry,
        user?.id ?? tempId,
        tempId,
      );

      const optimisticCountries = [optimisticEntry];

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          optimisticCountries,
          previousUniquePlaces,
        ),
      );

      return {
        previousUniquePlaces,
        tempId,
      };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        localeKey,
        onMutateResult.previousUniquePlaces,
      );
    },
    onSuccess: (savedCountry, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      const countries = [savedCountry];

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          countries,
          onMutateResult.previousUniquePlaces,
        ),
      );
    },
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await context.client.invalidateQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });
    },
  });
};

export const useRemoveCountry = () => {
  const { preferences } = useRegionPreferences();
  const { locale } = useLocale();
  const localeKey = [...uniquePlacesQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: (variables: RemoveCountryVariables) => {
      const normalizedInput = prepareCountryRemovalMutation(variables);

      return CountryService.removeCountry(
        normalizedInput.countryName,
        normalizedInput.cityName,
        {
          ukMode: preferences.ukMode,
          iso_a3: normalizedInput.iso_a3,
          iso_a2: normalizedInput.iso_a2,
        },
      );
    },
    retry: 0,
    onMutate: async (variables, context): Promise<RemoveCountryContext> => {
      const normalizedVariables = prepareCountryRemovalMutation(variables);

      await context.client.cancelQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });

      const previousUniquePlaces =
        context.client.getQueryData<UniquePlace[]>(localeKey);

      // Non-optimistic: do NOT remove from cache until server confirms.
      // The UI caller is responsible for showing a pending/disabled state.

      return {
        previousUniquePlaces,
      };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        localeKey,
        onMutateResult.previousUniquePlaces,
      );
    },
    onSuccess: (deletedEntries, _variables, onMutateResult, context) => {
      const normalizedVariables = prepareCountryRemovalMutation(_variables);

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          [],
          onMutateResult?.previousUniquePlaces,
          toRemovalMatchTarget(normalizedVariables),
          preferences.ukMode,
        ),
      );
    },
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await context.client.invalidateQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });
    },
  });
};

export const useToggleCountry = () => {
  const { user } = useAuth();
  const { preferences } = useRegionPreferences();
  const { locale } = useLocale();
  const localeKey = [...uniquePlacesQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: async (country: AddCountry) => {
      const normalizedCountry = prepareAddCountryMutation(country);
      const operationKey = getToggleOperationKey(
        normalizedCountry,
        preferences.ukMode,
      );

      const pendingOperation = pendingToggleOperations.get(operationKey);
      if (pendingOperation) {
        return pendingOperation;
      }

      const operation = CountryService.toggleCountry(normalizedCountry, {
        ukMode: preferences.ukMode,
      }).finally(() => {
        pendingToggleOperations.delete(operationKey);
      });

      pendingToggleOperations.set(operationKey, operation);
      return operation;
    },
    retry: 0,
    onMutate: async (country, context): Promise<ToggleCountryContext> => {
      const normalizedCountry = prepareAddCountryMutation(country);
      const countryTarget = toCountryMatchTarget(normalizedCountry);
      const tempId = `temp-${uuidv4()}`;

      await context.client.cancelQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });

      const previousUniquePlaces =
        context.client.getQueryData<UniquePlace[]>(localeKey);

      const isCurrentlyVisited = previousUniquePlaces?.some((entry) =>
        matchesCountryEntry(entry, countryTarget, preferences.ukMode),
      );

      if (isCurrentlyVisited) {
        // Non-optimistic for removal: do NOT remove from cache yet.
        // onSuccess will apply the removal once the server confirms.
        return {
          previousUniquePlaces,
        };
      }

      const optimisticEntry = createOptimisticCountry(
        normalizedCountry,
        user?.id ?? tempId,
        tempId,
      );

      const optimisticCountries = [optimisticEntry];

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          optimisticCountries,
          previousUniquePlaces,
        ),
      );

      return {
        previousUniquePlaces,
        tempId,
      };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        localeKey,
        onMutateResult.previousUniquePlaces,
      );
    },
    onSuccess: (response, _variables, onMutateResult, context) => {
      const normalizedVariables = prepareAddCountryMutation(_variables);
      const resultEntries = Array.isArray(response.result)
        ? response.result
        : [response.result];

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          resultEntries,
          onMutateResult?.previousUniquePlaces,
          response.operation === "removed"
            ? toCountryMatchTarget(normalizedVariables)
            : undefined,
          preferences.ukMode,
        ),
      );
    },
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await context.client.invalidateQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });
    },
  });
};

export const useSwitchUkMode = () => {
  const { user } = useAuth();

  return useMutation({
    mutationFn: (newMode: UkMode) => {
      if (!user?.id) throw new Error("Not authenticated");
      return CountryService.switchUkMode(user.id, newMode);
    },
    retry: 0,
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await Promise.all([
        context.client.invalidateQueries({
          queryKey: uniquePlacesQueryOptions.queryKey,
        }),
        context.client.invalidateQueries({
          queryKey: tripsQueryOptions.queryKey,
        }),
      ]);
    },
  });
};

export const useEditCountry = () => {
  const { user } = useAuth();
  const { locale } = useLocale();
  const localeKey = [...uniquePlacesQueryOptions.queryKey, locale] as [
    string,
    string,
  ];

  return useMutation({
    mutationFn: (country: EditCountryVariables) =>
      CountryService.editCountry(prepareEditCountryMutation(country)),
    retry: 0,
    onMutate: async (country, context): Promise<EditCountryContext> => {
      const normalizedCountry = prepareEditCountryMutation(country);
      await context.client.cancelQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });

      const previousUniquePlaces =
        context.client.getQueryData<UniquePlace[]>(localeKey);

      const optimisticCountries = [
        createOptimisticCountryEntry(
          normalizedCountry,
          user?.id ?? normalizedCountry.id,
        ),
      ];

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          optimisticCountries,
          previousUniquePlaces,
        ),
      );

      return {
        previousUniquePlaces,
      };
    },
    onError: (_error, _variables, onMutateResult, context) => {
      if (!onMutateResult) {
        return;
      }

      context.client.setQueryData(
        localeKey,
        onMutateResult.previousUniquePlaces,
      );
    },
    onSuccess: (savedCountry, _variables, onMutateResult, context) => {
      const countries = [savedCountry];

      context.client.setQueryData<UniquePlace[]>(
        localeKey,
        upsertUniquePlacesFromCountries(
          countries,
          onMutateResult?.previousUniquePlaces,
        ),
      );
    },
    onSettled: async (_data, _error, _variables, _onMutateResult, context) => {
      await context.client.invalidateQueries({
        queryKey: uniquePlacesQueryOptions.queryKey,
      });
    },
  });
};
