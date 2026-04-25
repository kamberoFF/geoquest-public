import { AddCountry, UpdateCountry } from "@/types/Countries";
import { ContextAddTrip, ContextUpdateTrip } from "@/types/Trips";
import { inclusiveDurationDays, isValidISODate } from "@/utils/dates";
import {
    PLACE_NAME_ALLOWED_CHARS_REGEX,
    sanitizeText,
} from "@/utils/sanitizer";
import { SUPPORTED_TRANSPORTS } from "@/utils/transport";

export const TRIP_NOTE_MAX_LENGTH = 500;

const PLACE_NAME_MAX_LENGTH = 100;
const ALLOWED_TRANSPORTS = new Set<string>([
  ...SUPPORTED_TRANSPORTS,
  "unknown",
]);

type CountryAddMutationInput = AddCountry;

function normalizePlaceName(
  value: string,
  fieldLabel: string,
  minLength = 2,
): string {
  const normalized = sanitizeText(value, {
    maxLength: PLACE_NAME_MAX_LENGTH,
    allowedChars: PLACE_NAME_ALLOWED_CHARS_REGEX,
  });

  if (normalized.length < minLength) {
    throw new Error(
      `${fieldLabel} must be at least ${minLength} characters long.`,
    );
  }

  return normalized;
}

export function normalizeCountryMutationInput<
  T extends CountryAddMutationInput,
>(country: T): T {
  const normalizedName = normalizePlaceName(country.name, "Country name");
  const normalizedCity =
    country.type === "city"
      ? normalizePlaceName(country.city ?? "", "City name")
      : null;

  if (!country.iso_a2?.trim()) {
    throw new Error("Country code is required.");
  }

  if (!country.iso_a3?.trim()) {
    throw new Error("Country ISO A3 code is required.");
  }

  if (!country.continent?.trim()) {
    throw new Error("Continent is required.");
  }

  return {
    ...country,
    iso_a2: country.iso_a2.trim().toUpperCase(),
    iso_a3: country.iso_a3.trim().toUpperCase(),
    continent: country.continent.trim(),
    name: normalizedName,
    city: normalizedCity,
  };
}

export function normalizeCountryRemovalInput(input: {
  countryName: string;
  cityName?: string | null;
  iso_a3?: string;
  iso_a2?: string;
}) {
  return {
    countryName: normalizePlaceName(input.countryName, "Country name"),
    cityName: input.cityName
      ? normalizePlaceName(input.cityName, "City name")
      : input.cityName ?? null,
    iso_a3: input.iso_a3?.trim().toUpperCase(),
    iso_a2: input.iso_a2?.trim().toUpperCase(),
  };
}

export function normalizeTripMutationInput<
  T extends ContextAddTrip | ContextUpdateTrip,
>(trip: T): T {
  if (!trip.country) {
    throw new Error("Country details are required.");
  }

  if (!trip.country.type) {
    throw new Error("Country type is required.");
  }

  if (!trip.country.name) {
    throw new Error("Country name is required.");
  }

  if (!trip.country.iso_a2?.trim()) {
    throw new Error("Country code is required.");
  }

  if (!trip.country.iso_a3?.trim()) {
    throw new Error("Country ISO A3 code is required.");
  }

  if (!trip.country.continent?.trim()) {
    throw new Error("Continent is required.");
  }

  const normalizedCountry = {
    ...trip.country,
    iso_a2: trip.country.iso_a2.trim().toUpperCase(),
    iso_a3: trip.country.iso_a3.trim().toUpperCase(),
    continent: trip.country.continent.trim(),
    name: normalizePlaceName(trip.country.name, "Country name"),
    city:
      trip.country.type === "city"
        ? normalizePlaceName(trip.country.city ?? "", "City name")
        : null,
  };

  if (!trip.transport) {
    throw new Error("Transport type is required.");
  }

  if (!ALLOWED_TRANSPORTS.has(trip.transport)) {
    throw new Error("Transport type is invalid.");
  }

  if (!trip.start_date || !trip.end_date) {
    throw new Error("Trip dates are required.");
  }

  if (!isValidISODate(trip.start_date) || !isValidISODate(trip.end_date)) {
    throw new Error("Trip dates are invalid.");
  }

  if (inclusiveDurationDays(trip.start_date, trip.end_date) <= 0) {
    throw new Error("End date must be after start date.");
  }

  const normalizedNote =
    typeof trip.note === "string"
      ? sanitizeText(trip.note, {
          trim: true,
          collapseWhitespace: false,
          allowNewlines: true,
          maxLength: TRIP_NOTE_MAX_LENGTH,
        })
      : null;

  return {
    ...trip,
    country: normalizedCountry,
    note: normalizedNote ?? null,
  };
}

export function normalizeCountryUpdateMutationInput<
  T extends UpdateCountry & { id: string },
>(country: T): T {
  if (!country.id) {
    throw new Error("Country ID is required.");
  }

  if (!country.type) {
    throw new Error("Country type is required.");
  }

  if (!country.name) {
    throw new Error("Country name is required.");
  }

  if (!country.iso_a2?.trim()) {
    throw new Error("Country code is required.");
  }

  if (!country.iso_a3?.trim()) {
    throw new Error("Country ISO A3 code is required.");
  }

  if (!country.continent?.trim()) {
    throw new Error("Continent is required.");
  }

  const normalizedName = normalizePlaceName(country.name, "Country name");
  const normalizedCity =
    country.type === "city"
      ? normalizePlaceName(country.city ?? "", "City name")
      : null;

  return {
    ...country,
    iso_a2: country.iso_a2.trim().toUpperCase(),
    iso_a3: country.iso_a3.trim().toUpperCase(),
    continent: country.continent.trim(),
    name: normalizedName,
    city: normalizedCity,
  };
}
