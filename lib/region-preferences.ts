import { createLogger } from "@/utils/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
    DEFAULT_REGION_PREFERENCES,
    type DisputedTerritoryKey,
    type RegionPreferences,
    type TranscontinentalKey,
} from "@/constants/regions";

const STORAGE_KEY = "@app_region_preferences";
const logger = createLogger("RegionPreferences");

type Listener = (nextPreferences: RegionPreferences) => void;

const listeners = new Set<Listener>();

function notify(nextPreferences: RegionPreferences) {
  for (const listener of listeners) {
    try {
      listener(nextPreferences);
    } catch (err) {
      logger.warn("listener error:", err);
    }
  }
}

const DISPUTED_KEYS: DisputedTerritoryKey[] = ["CRM", "PSE", "TWN"];
const TRANSCONTINENTAL_KEYS: TranscontinentalKey[] = [
  "AZE",
  "CYP",
  "EGY",
  "GEO",
  "KAZ",
  "PAN",
  "RUS",
  "TUR",
];

function isValidShape(value: unknown): value is RegionPreferences {
  if (typeof value !== "object" || value === null) return false;

  const obj = value as Record<string, unknown>;

  if (obj.ukMode !== "unified" && obj.ukMode !== "split") return false;

  if (
    typeof obj.disputedTerritories !== "object" ||
    obj.disputedTerritories === null
  )
    return false;
  const dt = obj.disputedTerritories as Record<string, unknown>;
  for (const key of DISPUTED_KEYS) {
    if (typeof dt[key] !== "string") return false;
  }

  if (
    typeof obj.transcontinentalCountries !== "object" ||
    obj.transcontinentalCountries === null
  )
    return false;
  const tc = obj.transcontinentalCountries as Record<string, unknown>;
  for (const key of TRANSCONTINENTAL_KEYS) {
    if (typeof tc[key] !== "string") return false;
  }

  return true;
}

export async function loadStoredRegionPreferences(): Promise<RegionPreferences | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (isValidShape(parsed)) {
      return parsed;
    }

    logger.warn("Stored region preferences have invalid shape, ignoring");
    return null;
  } catch (err) {
    logger.warn("Error loading region preferences:", err);
    return null;
  }
}

export async function setStoredRegionPreferences(
  preferences: RegionPreferences,
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  notify(preferences);
}

export async function clearStoredRegionPreferences(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  notify(DEFAULT_REGION_PREFERENCES);
}

export function subscribeRegionPreferences(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
